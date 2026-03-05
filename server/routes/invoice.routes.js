const express = require('express');
const multer = require('multer');
const path = require('path');
const InvoiceController = require('../controllers/invoice.controller');

const router = express.Router();

// Multer 配置：保存到 server/uploads/
const storage = multer.diskStorage({
  destination: path.join(__dirname, '../uploads'),
  filename: (req, file, cb) => {
    const uniqueName = Date.now() + '-' + Math.round(Math.random() * 1e9) + path.extname(file.originalname);
    cb(null, uniqueName);
  }
});

const upload = multer({
  storage,
  limits: { fileSize: 10 * 1024 * 1024 }, // 10MB
  fileFilter: (req, file, cb) => {
    const allowedTypes = /jpeg|jpg|png|bmp|webp/;
    const extOk = allowedTypes.test(path.extname(file.originalname).toLowerCase());
    const mimeOk = allowedTypes.test(file.mimetype.split('/')[1]);
    if (extOk || mimeOk) {
      cb(null, true);
    } else {
      cb(new Error('仅支持 JPG/PNG/BMP/WEBP 图片格式'));
    }
  }
});

// 注意：statistics 路由必须在 :id 路由之前，否则 "statistics" 会被当作 id
router.get('/statistics/summary', InvoiceController.statistics);

router.post('/upload', upload.single('file'), InvoiceController.upload);
router.get('/', InvoiceController.list);
router.get('/:id', InvoiceController.detail);
router.get('/:id/image', InvoiceController.getImage);
router.delete('/:id', InvoiceController.delete);

module.exports = router;
