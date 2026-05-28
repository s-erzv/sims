module sims_sbt::sbt {
    use std::string::String;
    use sui::event;
    use sui::clock::{Self, Clock};
    use sui::vec_map::{Self, VecMap};

    // === Error constants ===
    // Named codes to avoid magic numbers in assert! sites.
    const E_SEQUENCE_NOT_MET: u64 = 1;
    const E_ALREADY_MINTED: u64 = 2;
    const E_ALREADY_REVOKED: u64 = 3;

    // === Capabilities ===
    // AdminCap gates every mutating entry function. Held by the deployer.
    public struct AdminCap has key {
        id: UID
    }

    // === SBT object ===
    // Soulbound by construction:
    //   1. Only the `key` ability is granted — `store` is intentionally omitted.
    //   2. Without `store`, `transfer::public_transfer` cannot move this object.
    //   3. `transfer::transfer` (the restricted variant) can only be called by
    //      the defining module, and this module never exposes a wrapper for it
    //      after the initial mint. So once the AcademicMilestone reaches the
    //      student, no API path can move it again.
    //   4. `issued_to` is recorded on-chain as immutable provenance — auditors
    //      can prove the original recipient even if account custody changes.
    public struct AcademicMilestone has key {
        id: UID,
        student_id: String,
        milestone_type: u8,
        ipfs_cid: String,
        issued_to: address,
        issued_at: u64,
    }

    // === Shared registries ===
    // Per-student record of completed milestone types. Lives as a shared object
    // so any admin transaction can read/update it without ownership transfer.
    public struct MilestoneRegistry has key {
        id: UID,
        completed: VecMap<String, vector<u8>>
    }

    // Revocation list. Since the SBT itself cannot be moved back to the issuer,
    // verifiers must consult this list off-chain to decide whether a credential
    // is still valid.
    public struct RevokedMilestones has key {
        id: UID,
        ids: vector<address>
    }

    // === Events ===
    public struct MilestoneMintedEvent has copy, drop {
        milestone_id: address,
        student_address: address,
        student_id: String,
        milestone_type: u8,
        issued_at: u64,
    }

    public struct MilestoneRevokedEvent has copy, drop {
        milestone_id: address,
        revoked_by: address,
    }

    // === Init ===
    // Runs once at module publish. Sets up the admin capability and both
    // shared registries the contract relies on.
    fun init(ctx: &mut TxContext) {
        transfer::transfer(
            AdminCap { id: object::new(ctx) },
            ctx.sender()
        );

        transfer::share_object(MilestoneRegistry {
            id: object::new(ctx),
            completed: vec_map::empty<String, vector<u8>>()
        });

        transfer::share_object(RevokedMilestones {
            id: object::new(ctx),
            ids: vector[]
        });
    }

    // === Mint ===
    // Issues a new milestone SBT to `student_address`. Enforces:
    //   - Sequence: milestone_type N (N>0) requires milestone_type N-1 already
    //     recorded for the same student_id in the registry.
    //   - Dedup: the same student_id cannot receive the same milestone_type
    //     twice.
    public fun mint_milestone(
        _: &AdminCap,
        registry: &mut MilestoneRegistry,
        clock: &Clock,
        student_address: address,
        student_id: String,
        milestone_type: u8,
        ipfs_cid: String,
        ctx: &mut TxContext
    ) {
        // 1. Validate against registry state before allocating anything.
        validate_sequence_and_dedup(registry, &student_id, milestone_type);

        // 2. Build the SBT object.
        let uid = object::new(ctx);
        let milestone_id = object::uid_to_address(&uid);
        let issued_at = clock::timestamp_ms(clock);

        let sbt = AcademicMilestone {
            id: uid,
            student_id,
            milestone_type,
            ipfs_cid,
            issued_to: student_address,
            issued_at,
        };

        // 3. Record completion in the registry.
        record_milestone(registry, sbt.student_id, milestone_type);

        // 4. Emit event for off-chain indexers.
        event::emit(MilestoneMintedEvent {
            milestone_id,
            student_address,
            student_id: sbt.student_id,
            milestone_type,
            issued_at,
        });

        // 5. One-time transfer to student. No further transfer API exists.
        transfer::transfer(sbt, student_address);
    }

    // === Revoke ===
    // Marks a previously-minted SBT object id as revoked. Verifiers should
    // treat the credential as invalid even though the object still exists in
    // the student's address.
    public fun revoke_milestone(
        _: &AdminCap,
        revoked: &mut RevokedMilestones,
        milestone_id: address,
        ctx: &TxContext
    ) {
        assert!(!is_revoked_internal(revoked, milestone_id), E_ALREADY_REVOKED);
        vector::push_back(&mut revoked.ids, milestone_id);

        event::emit(MilestoneRevokedEvent {
            milestone_id,
            revoked_by: ctx.sender(),
        });
    }

    // === Internal helpers ===
    fun validate_sequence_and_dedup(
        registry: &MilestoneRegistry,
        student_id: &String,
        milestone_type: u8
    ) {
        let has_entry = vec_map::contains(&registry.completed, student_id);

        // Sequence guard.
        if (milestone_type > 0) {
            assert!(has_entry, E_SEQUENCE_NOT_MET);
            let list = vec_map::get(&registry.completed, student_id);
            assert!(contains_u8(list, milestone_type - 1), E_SEQUENCE_NOT_MET);
        };

        // Dedup guard.
        if (has_entry) {
            let list = vec_map::get(&registry.completed, student_id);
            assert!(!contains_u8(list, milestone_type), E_ALREADY_MINTED);
        };
    }

    fun record_milestone(
        registry: &mut MilestoneRegistry,
        student_id: String,
        milestone_type: u8
    ) {
        if (vec_map::contains(&registry.completed, &student_id)) {
            let list = vec_map::get_mut(&mut registry.completed, &student_id);
            vector::push_back(list, milestone_type);
        } else {
            let mut new_list = vector[];
            vector::push_back(&mut new_list, milestone_type);
            vec_map::insert(&mut registry.completed, student_id, new_list);
        };
    }

    fun contains_u8(v: &vector<u8>, x: u8): bool {
        let len = vector::length(v);
        let mut i = 0;
        while (i < len) {
            if (*vector::borrow(v, i) == x) return true;
            i = i + 1;
        };
        false
    }

    fun is_revoked_internal(revoked: &RevokedMilestones, milestone_id: address): bool {
        let len = vector::length(&revoked.ids);
        let mut i = 0;
        while (i < len) {
            if (*vector::borrow(&revoked.ids, i) == milestone_id) return true;
            i = i + 1;
        };
        false
    }

    // === Getters ===
    public fun student_id(sbt: &AcademicMilestone): String { sbt.student_id }
    public fun milestone_type(sbt: &AcademicMilestone): u8 { sbt.milestone_type }
    public fun ipfs_cid(sbt: &AcademicMilestone): String { sbt.ipfs_cid }
    public fun issued_to(sbt: &AcademicMilestone): address { sbt.issued_to }
    public fun issued_at(sbt: &AcademicMilestone): u64 { sbt.issued_at }

    public fun is_revoked(revoked: &RevokedMilestones, milestone_id: address): bool {
        is_revoked_internal(revoked, milestone_id)
    }

    public fun get_student_milestones(
        registry: &MilestoneRegistry,
        student_id: String
    ): vector<u8> {
        if (vec_map::contains(&registry.completed, &student_id)) {
            *vec_map::get(&registry.completed, &student_id)
        } else {
            vector[]
        }
    }
}
