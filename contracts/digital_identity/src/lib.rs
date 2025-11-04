#![no_std]

use soroban_sdk::{contractimpl, Address, Env, String};

pub struct DigitalIdentity;

#[contractimpl]
impl DigitalIdentity {
	// --- User identity (existing) ---
	pub fn register_user(env: Env, user: Address, name: String, email: String) {
		env.storage().set(&user, &(name, email, false));
	}

	pub fn get_user(env: Env, user: Address) -> (String, String, bool) {
		env.storage()
			.get(&user)
			.expect("no identity found for address")
	}

	pub fn verify_user(env: Env, user: Address) {
		if let Some((name, email, _)) = env.storage().get::<Address, (String, String, bool)>(&user) {
			env.storage().set(&user, &(name, email, true));
		}
	}

	pub fn revoke_user(env: Env, user: Address) {
		env.storage().remove(&user);
	}

	// --- Item identity (new) ---
	// item_id is a String key; value = (owner Address, name, metadata, verified)
	pub fn register_item(env: Env, item_id: String, owner: Address, name: String, metadata: String) {
		// store under item_id
		env.storage().set(&item_id, &(owner, name, metadata, false));
	}

	pub fn get_item(env: Env, item_id: String) -> (Address, String, String, bool) {
		env.storage()
			.get(&item_id)
			.expect("no item found for id")
	}

	pub fn verify_item(env: Env, item_id: String) {
		if let Some((owner, name, metadata, _)) = env.storage().get::<String, (Address, String, String, bool)>(&item_id) {
			env.storage().set(&item_id, &(owner, name, metadata, true));
		}
	}

	pub fn revoke_item(env: Env, item_id: String) {
		env.storage().remove(&item_id);
	}
}
