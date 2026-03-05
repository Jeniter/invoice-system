const pool = require('../config/db');

const InvoiceModel = {
  // 插入发票记录
  async create(data) {
    const sql = `INSERT INTO invoices
      (\`发票代码\`, \`发票号码\`, \`开票日期\`, \`发票类型\`,
       \`购买方名称\`, \`购买方税号\`, \`销售方名称\`, \`销售方税号\`,
       \`不含税金额\`, \`税额\`, \`价税合计\`, \`备注\`,
       \`图片路径\`, \`图片数据\`, \`AI识别结果\`)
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
      whereClauses.push('`开票日期` >= ?');
      params.push(startDate);
    }
    if (endDate) {
      whereClauses.push('`开票日期` <= ?');
      params.push(endDate);
    }
    if (keyword) {
      whereClauses.push(`(
        \`发票代码\` LIKE ? OR \`发票号码\` LIKE ? OR
        \`购买方名称\` LIKE ? OR \`销售方名称\` LIKE ? OR
        \`发票类型\` LIKE ? OR \`备注\` LIKE ?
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

    // 查询列表（不返回 图片数据，太大了）
    const listSql = `SELECT id,
      \`发票代码\` as invoice_code, \`发票号码\` as invoice_number,
      \`开票日期\` as invoice_date, \`发票类型\` as invoice_type,
      \`购买方名称\` as buyer_name, \`购买方税号\` as buyer_tax_no,
      \`销售方名称\` as seller_name, \`销售方税号\` as seller_tax_no,
      \`不含税金额\` as amount, \`税额\` as tax_amount,
      \`价税合计\` as total_amount, \`备注\` as remarks,
      \`图片路径\` as image_path, \`创建时间\` as created_at
      FROM invoices ${whereStr}
      ORDER BY \`创建时间\` DESC
      LIMIT ? OFFSET ?`;
    const listParams = [...params, String(pageSize), String(offset)];
    const [rows] = await pool.execute(listSql, listParams);

    return { list: rows, total, page, pageSize };
  },

  // 根据ID查询单条发票
  async findById(id) {
    const sql = `SELECT id,
      \`发票代码\` as invoice_code, \`发票号码\` as invoice_number,
      \`开票日期\` as invoice_date, \`发票类型\` as invoice_type,
      \`购买方名称\` as buyer_name, \`购买方税号\` as buyer_tax_no,
      \`销售方名称\` as seller_name, \`销售方税号\` as seller_tax_no,
      \`不含税金额\` as amount, \`税额\` as tax_amount,
      \`价税合计\` as total_amount, \`备注\` as remarks,
      \`图片路径\` as image_path, \`AI识别结果\` as raw_ocr_result,
      \`创建时间\` as created_at
      FROM invoices WHERE id = ?`;
    const [rows] = await pool.execute(sql, [id]);
    return rows[0] || null;
  },

  // 获取发票图片二进制数据
  async getImage(id) {
    const sql = 'SELECT `图片数据` as image_data, `图片路径` as image_path FROM invoices WHERE id = ?';
    const [rows] = await pool.execute(sql, [id]);
    return rows[0] || null;
  },

  // 统计汇总（支持日期范围 + 模糊搜索）
  async getStatistics({ startDate, endDate, keyword }) {
    let whereClauses = [];
    let params = [];

    if (startDate) {
      whereClauses.push('`开票日期` >= ?');
      params.push(startDate);
    }
    if (endDate) {
      whereClauses.push('`开票日期` <= ?');
      params.push(endDate);
    }
    if (keyword) {
      whereClauses.push(`(
        \`发票代码\` LIKE ? OR \`发票号码\` LIKE ? OR
        \`购买方名称\` LIKE ? OR \`销售方名称\` LIKE ? OR
        \`发票类型\` LIKE ? OR \`备注\` LIKE ?
      )`);
      const like = `%${keyword}%`;
      params.push(like, like, like, like, like, like);
    }

    const whereStr = whereClauses.length > 0 ? 'WHERE ' + whereClauses.join(' AND ') : '';

    const sql = `SELECT
      COUNT(*) as totalCount,
      COALESCE(SUM(\`价税合计\`), 0) as totalAmount,
      COALESCE(SUM(\`不含税金额\`), 0) as totalAmountWithoutTax,
      COALESCE(SUM(\`税额\`), 0) as totalTaxAmount
      FROM invoices ${whereStr}`;

    const [rows] = await pool.execute(sql, params);
    return rows[0];
  },

  // 删除发票
  async deleteById(id) {
    const sql = 'DELETE FROM invoices WHERE id = ?';
    const [result] = await pool.execute(sql, [id]);
    if (result.affectedRows > 0) {
      const [rows] = await pool.execute('SELECT COUNT(*) as cnt FROM invoices');
      if (rows[0].cnt === 0) {
        await pool.execute('ALTER TABLE invoices AUTO_INCREMENT = 1');
      }
    }
    return result.affectedRows > 0;
  }
};

module.exports = InvoiceModel;
