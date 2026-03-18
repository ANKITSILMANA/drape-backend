/**
 * DATABASE ADAPTER INTERFACE
 * 
 * This file defines the contract that any database adapter must follow.
 * To switch from Supabase to PostgreSQL/MongoDB/Firebase:
 * 1. Create a new adapter in /config/adapters/ (e.g., postgresAdapter.js)
 * 2. Implement all the same methods below
 * 3. Change the export in this file to point to the new adapter
 * 
 * Services import from this file — they never import from a specific adapter.
 */

const supabaseAdapter = require('./adapters/supabaseAdapter');

// SWAP THIS LINE TO CHANGE YOUR DATABASE:
// const adapter = require('./adapters/postgresAdapter');
// const adapter = require('./adapters/mongoAdapter');
// const adapter = require('./adapters/firebaseAdapter');

const adapter = supabaseAdapter;

module.exports = adapter;
