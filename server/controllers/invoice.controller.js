const fs = require('fs');
const path = require('path');
const InvoiceModel = require('../models/invoice.model');
const { recognizeInvoice } = require('../services/ocr.service');

const InvoiceController = {
  // POST /api/invoices/upload - 上传并识别发票
  async upload(req, res) {
    try {
      if (!req.file) {
        return res.status(400).json({ code: 400, message: '请上传发票图片' });
      }

      const imagePath = req.file.path;
      const imageData = fs.readFileSync(imagePath);

      // 调用 GPT-4o-mini 识别
      const ocrResult = await recognizeInvoice(imagePath);

      // 存入数据库
      const id = await InvoiceModel.create({
        invoice_code: ocrResult.invoice_code,
        invoice_number: ocrResult.invoice_number,
        invoice_date: ocrResult.invoice_date,
        invoice_type: ocrResult.invoice_type,
        buyer_name: ocrResult.buyer_name,
        buyer_tax_no: ocrResult.buyer_tax_no,
        seller_name: ocrResult.seller_name,
        seller_tax_no: ocrResult.seller_tax_no,
        amount: ocrResult.amount,
        tax_amount: ocrResult.tax_amount,
        total_amount: ocrResult.total_amount,
        remarks: ocrResult.remarks,
        image_path: imagePath,
        image_data: imageData,
        raw_ocr_result: JSON.stringify(ocrResult)
      });

      res.json({
        code: 200,
        message: '发票上传识别成功',
        data: { id, ...ocrResult }
      });
    } catch (err) {
      console.error('发票上传识别失败:', err);
      res.status(500).json({ code: 500, message: '发票识别失败: ' + err.message });
    }
  },

  // GET /api/invoices - 查询发票列表
  async list(req, res) {
    try {
      const { page = 1, pageSize = 10, startDate, endDate, keyword } = req.query;
      const result = await InvoiceModel.findAll({
        page: parseInt(page),
        pageSize: parseInt(pageSize),
        startDate,
        endDate,
        keyword
      });
      res.json({ code: 200, data: result });
    } catch (err) {
      console.error('查询发票列表失败:', err);
      res.status(500).json({ code: 500, message: '查询失败: ' + err.message });
    }
  },

  // GET /api/invoices/statistics/summary - 统计汇总
  async statistics(req, res) {
    try {
      const { startDate, endDate, keyword } = req.query;
      const result = await InvoiceModel.getStatistics({ startDate, endDate, keyword });
      res.json({ code: 200, data: result });
    } catch (err) {
      console.error('统计查询失败:', err);
      res.status(500).json({ code: 500, message: '统计失败: ' + err.message });
    }
  },

  // GET /api/invoices/:id - 获取发票详情
  async detail(req, res) {
    try {
      const invoice = await InvoiceModel.findById(req.params.id);
      if (!invoice) {
        return res.status(404).json({ code: 404, message: '发票不存在' });
      }
      res.json({ code: 200, data: invoice });
    } catch (err) {
      console.error('查询发票详情失败:', err);
      res.status(500).json({ code: 500, message: '查询失败: ' + err.message });
    }
  },

  // GET /api/invoices/:id/image - 获取发票图片
  async getImage(req, res) {
    try {
      const result = await InvoiceModel.getImage(req.params.id);
      if (!result) {
        return res.status(404).json({ code: 404, message: '发票不存在' });
      }

      // 优先从数据库读取图片
      if (result.image_data) {
        const ext = path.extname(result.image_path || '.jpg').toLowerCase();
        const mimeMap = { '.jpg': 'image/jpeg', '.jpeg': 'image/jpeg', '.png': 'image/png', '.bmp': 'image/bmp' };
        res.set('Content-Type', mimeMap[ext] || 'image/jpeg');
        return res.send(result.image_data);
      }

      // 备选：从本地路径读取
      if (result.image_path && fs.existsSync(result.image_path)) {
        return res.sendFile(path.resolve(result.image_path));
      }

      res.status(404).json({ code: 404, message: '图片不存在' });
    } catch (err) {
      console.error('获取发票图片失败:', err);
      res.status(500).json({ code: 500, message: '获取图片失败: ' + err.message });
    }
  },

  // DELETE /api/invoices/:id - 删除发票
  async delete(req, res) {
    try {
      const invoice = await InvoiceModel.findById(req.params.id);
      if (!invoice) {
        return res.status(404).json({ code: 404, message: '发票不存在' });
      }

      // 删除本地图片文件
      if (invoice.image_path && fs.existsSync(invoice.image_path)) {
        fs.unlinkSync(invoice.image_path);
      }

      await InvoiceModel.deleteById(req.params.id);
      res.json({ code: 200, message: '删除成功' });
    } catch (err) {
      console.error('删除发票失败:', err);
      res.status(500).json({ code: 500, message: '删除失败: ' + err.message });
    }
  }
};

module.exports = InvoiceController;
