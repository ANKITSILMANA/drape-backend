/**
 * SUPABASE ADAPTER
 * 
 * All raw Supabase database operations live here.
 * Services call these methods — they never use supabase client directly.
 * 
 * To switch databases, create a new adapter with the same method signatures.
 */

const supabase = require('../supabase');

// ─── USERS ───────────────────────────────────────────────────────────────────

const users = {
  async findAll() {
    const { data, error } = await supabase
      .from('users')
      .select('id, name, email, role, created_at')
      .order('created_at', { ascending: false });
    if (error) throw error;
    return data;
  },

  async findById(id) {
    const { data, error } = await supabase
      .from('users')
      .select('id, name, email, role, created_at')
      .eq('id', id)
      .single();
    if (error) throw error;
    return data;
  },

  async findByEmail(email) {
    const { data, error } = await supabase
      .from('users')
      .select('*')
      .eq('email', email)
      .single();
    if (error && error.code !== 'PGRST116') throw error;
    return data;
  },

  async create(userData) {
    const { data, error } = await supabase
      .from('users')
      .insert([userData])
      .select('id, name, email, role, created_at')
      .single();
    if (error) throw error;
    return data;
  },

  async update(id, updates) {
    const { data, error } = await supabase
      .from('users')
      .update(updates)
      .eq('id', id)
      .select('id, name, email, role, created_at')
      .single();
    if (error) throw error;
    return data;
  },

  async delete(id) {
    const { error } = await supabase.from('users').delete().eq('id', id);
    if (error) throw error;
    return true;
  },

  async count() {
    const { count, error } = await supabase
      .from('users')
      .select('*', { count: 'exact', head: true });
    if (error) throw error;
    return count;
  }
};

// ─── PRODUCTS ─────────────────────────────────────────────────────────────────

const products = {
  async findAll({ category, search, page = 1, limit = 12 } = {}) {
    let query = supabase
      .from('products')
      .select('*', { count: 'exact' })
      .order('created_at', { ascending: false });

    if (category) query = query.eq('category', category);
    if (search) query = query.ilike('name', `%${search}%`);

    const from = (page - 1) * limit;
    const to = from + limit - 1;
    query = query.range(from, to);

    const { data, error, count } = await query;
    if (error) throw error;
    return { data, count };
  },

  async findById(id) {
    const { data, error } = await supabase
      .from('products')
      .select('*')
      .eq('id', id)
      .single();
    if (error) throw error;
    return data;
  },

  async create(productData) {
    const { data, error } = await supabase
      .from('products')
      .insert([productData])
      .select()
      .single();
    if (error) throw error;
    return data;
  },

  async update(id, updates) {
    const { data, error } = await supabase
      .from('products')
      .update(updates)
      .eq('id', id)
      .select()
      .single();
    if (error) throw error;
    return data;
  },

  async delete(id) {
    const { error } = await supabase.from('products').delete().eq('id', id);
    if (error) throw error;
    return true;
  },

  async count() {
    const { count, error } = await supabase
      .from('products')
      .select('*', { count: 'exact', head: true });
    if (error) throw error;
    return count;
  }
};

// ─── ORDERS ──────────────────────────────────────────────────────────────────

const orders = {
  async findAll({ page = 1, limit = 20 } = {}) {
    const from = (page - 1) * limit;
    const to = from + limit - 1;

    const { data, error, count } = await supabase
      .from('orders')
      .select(`
        *,
        users (id, name, email),
        order_items (
          id, quantity, price,
          products (id, name, image_url)
        )
      `, { count: 'exact' })
      .order('created_at', { ascending: false })
      .range(from, to);
    if (error) throw error;
    return { data, count };
  },

  async findByUserId(userId) {
    const { data, error } = await supabase
      .from('orders')
      .select(`
        *,
        order_items (
          id, quantity, price,
          products (id, name, image_url, category)
        )
      `)
      .eq('user_id', userId)
      .order('created_at', { ascending: false });
    if (error) throw error;
    return data;
  },

  async findById(id) {
    const { data, error } = await supabase
      .from('orders')
      .select(`
        *,
        users (id, name, email),
        order_items (
          id, quantity, price,
          products (id, name, image_url, category)
        )
      `)
      .eq('id', id)
      .single();
    if (error) throw error;
    return data;
  },

  async create(orderData) {
    // Strip undefined fields so Supabase doesn't complain
    const clean = Object.fromEntries(
      Object.entries(orderData).filter(([_, v]) => v !== undefined)
    );
    const { data, error } = await supabase
      .from('orders')
      .insert([clean])
      .select()
      .single();
    if (error) throw error;
    return data;
  },

  async updateStatus(id, status) {
    const { data, error } = await supabase
      .from('orders')
      .update({ status })
      .eq('id', id)
      .select()
      .single();
    if (error) throw error;
    return data;
  },

  async count() {
    const { count, error } = await supabase
      .from('orders')
      .select('*', { count: 'exact', head: true });
    if (error) throw error;
    return count;
  },

  async totalRevenue() {
    const { data, error } = await supabase
      .from('orders')
      .select('total_price')
      .eq('status', 'completed');
    if (error) throw error;
    return data.reduce((sum, o) => sum + parseFloat(o.total_price), 0);
  }
};

// ─── ORDER ITEMS ──────────────────────────────────────────────────────────────

const orderItems = {
  async createMany(items) {
    const { data, error } = await supabase
      .from('order_items')
      .insert(items)
      .select();
    if (error) throw error;
    return data;
  }
};

// ─── RETURN REQUESTS ──────────────────────────────────────────────────────────

const returnRequests = {
  async create(data) {
    const { data: result, error } = await supabase
      .from('return_requests')
      .insert([data])
      .select()
      .single();
    if (error) throw error;
    return result;
  },

  async findByUserId(userId) {
    const { data, error } = await supabase
      .from('return_requests')
      .select(`*, orders(id, total_price, status, order_items(quantity, price, products(name, image_url)))`)
      .eq('user_id', userId)
      .order('created_at', { ascending: false });
    if (error) throw error;
    return data;
  },

  async findByOrderId(orderId) {
    const { data, error } = await supabase
      .from('return_requests')
      .select('*')
      .eq('order_id', orderId);
    if (error) throw error;
    return data;
  },

  async findAll() {
    const { data, error } = await supabase
      .from('return_requests')
      .select(`*, users(name, email), orders(id, total_price, status)`)
      .order('created_at', { ascending: false });
    if (error) throw error;
    return data;
  },

  async updateStatus(id, { status, admin_note }) {
    const { data, error } = await supabase
      .from('return_requests')
      .update({ status, admin_note, updated_at: new Date().toISOString() })
      .eq('id', id)
      .select()
      .single();
    if (error) throw error;
    return data;
  }
};

module.exports = { users, products, orders, orderItems, returnRequests };
