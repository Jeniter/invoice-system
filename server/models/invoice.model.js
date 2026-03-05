const pool = require('../config/db');

const InvoiceModel = {
  // 插入发票记录
  async create(data) {
    const sql = `INSERT INTO invoices
      (invoice_code, invoice_number, invoice_date, invoice_type,
       buyer_name, buyer_tax_no, seller_name, seller_tax_no,
       amount, tax_amount, total_amount, remarks,
       image_path, image_data, raw_ocr_result)
      VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`;
    const params = [
      data.invoice_code, data.invoice_number, data.invoice_date, data.invoice_type,
      data.buyer_name, data.buyer_tax_no, data.seller_name, data.seller_tax_no,
      data.amount || 0, data.tax_amount || 0, data.total_amount || 0, data.remarks,
      data.image_path, data.image_data, data.raw_ocr_result
    ];
    const [result] = await pool.execute(sql, params);
    return result.insertId;
  },

  // 分页查询发票列表（支持日期范围 + 模糊搜索）
  async findAll({ page = 1, pageSize = 10, startDate, endDate, keyword }) {
    let whereClauses = [];
    let params = [];

    if (startDate) {
      whereClauses.push('invoice_date >= ?');
      params.push(startDate);
    }
    if (endDate) {
      whereClauses.push('invoice_date <= ?');
      params.push(endDate);
    }
    if (keyword) {
      whereClauses.push(`(
        invoice_code LIKE ? OR invoice_number LIKE ? OR
        buyer_name LIKE ? OR seller_name LIKE ? OR
        invoice_type LIKE ? OR remarks LIKE ?
      )`);
      const like = `%${keyword}%`;
      params.push(like, like, like, like, like, like);
    }

    const whereStr = whereClauses.length > 0 ? 'WHERE ' + whereClauses.join(' AND ') : '';
    const offset = (page - 1) * pageSize;

    // 查询总数
    const countSql = `SELECT COUNT(*) as total FROM invoices ${whereStr}`;
    const [countRows] = await pool.execute(countSql, params);
    const total = countRows[0].total;

    // 查询列表（不返回 image_data，太大了）
    const listSql = `SELECT id, invoice_code, invoice_number, invoice_date, invoice_type,
      buyer_name, buyer_tax_no, seller_name, seller_tax_no,
      amount, tax_amount, total_amount, remarks, image_path, created_at
      FROM invoices ${whereStr}
      ORDER BY created_at DESC
      LIMIT ? OFFSET ?`;
    const listParams = [...params, String(pageSize), String(offset)];
    const [rows] = await pool.execute(listSql, listParams);

    return { list: rows, total, page, pageSize };
  },

  // 根据ID查询单条发票
  async findById(id) {
    const sql = `SELECT id, invoice_code, invoice_number, invoice_date, invoice_type,
      buyer_name, buyer_tax_no, seller_name, seller_tax_no,
      amount, tax_amount, total_amount, remarks, image_path, raw_ocr_result, created_at
      FROM invoices WHERE id = ?`;
    const [rows] = await pool.execute(sql, [id]);
    return rows[0] || null;
  },

  // 获取发票图片二进制数据
  async getImage(id) {
    const sql = 'SELECT image_data, image_path FROM invoices WHERE id = ?';
    const [rows] = await pool.execute(sql, [id]);
    return rows[0] || null;
  },

  // 统计汇总（支持日期范围 + 模糊搜索）
  async getStatistics({ startDate, endDate, keyword }) {
    let whereClauses = [];
    let params = [];

    if (startDate) {
      whereClauses.push('invoice_date >= ?');
      params.push(startDate);
    }
    if (endDate) {
      whereClauses.push('invoice_date <= ?');
      params.push(endDate);
    }
    if (keyword) {
      whereClauses.push(`(
        invoice_code LIKE ? OR invoice_number LIKE ? OR
        buyer_name LIKE ? OR seller_name LIKE ? OR
        invoice_type LIKE ? OR remarks LIKE ?
      )`);
      const like = `%${keyword}%`;
      params.push(like, like, like, like, like, like);
    }

    const whereStr = whereClauses.length > 0 ? 'WHERE ' + whereClauses.join(' AND ') : '';

    const sql = `SELECT
      COUNT(*) as totalCount,
      COALESCE(SUM(total_amount), 0) as totalAmount,
      COALESCE(SUM(amount), 0) as totalAmountWithoutTax,
      COALESCE(SUM(tax_amount), 0) as totalTaxAmount
      FROM invoices ${whereStr}`;

    const [rows] = await pool.execute(sql, params);
    return rows[0];
  },

  // 删除发票
  async deleteById(id) {
    const sql = 'DELETE FROM invoices WHERE id = ?';
    const [result] = await pool.execute(sql, [id]);
    return result.affectedRows > 0;
  }
};

module.exports = InvoiceModel;
