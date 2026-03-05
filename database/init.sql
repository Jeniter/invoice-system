-- 发票识别智能管理系统 - 数据库初始化脚本
-- 创建时间: 2026-03-02

CREATE DATABASE IF NOT EXISTS invoice_system
  DEFAULT CHARACTER SET utf8mb4
  COLLATE utf8mb4_unicode_ci;

USE invoice_system;

CREATE TABLE IF NOT EXISTS invoices (
  id              INT AUTO_INCREMENT PRIMARY KEY,
  invoice_code    VARCHAR(50)   COMMENT '发票代码',
  invoice_number  VARCHAR(50)   COMMENT '发票号码',
  invoice_date    DATE          COMMENT '开票日期',
  invoice_type    VARCHAR(50)   COMMENT '发票类型(增值税普通/专用发票等)',
  buyer_name      VARCHAR(200)  COMMENT '购买方名称',
  buyer_tax_no    VARCHAR(50)   COMMENT '购买方纳税人识别号',
  seller_name     VARCHAR(200)  COMMENT '销售方名称',
  seller_tax_no   VARCHAR(50)   COMMENT '销售方纳税人识别号',
  amount          DECIMAL(12,2) DEFAULT 0.00 COMMENT '金额(不含税)',
  tax_amount      DECIMAL(12,2) DEFAULT 0.00 COMMENT '税额',
  total_amount    DECIMAL(12,2) DEFAULT 0.00 COMMENT '价税合计',
  remarks         TEXT          COMMENT '备注',
  image_path      VARCHAR(500)  COMMENT '图片本地存储路径',
  image_data      LONGBLOB      COMMENT '图片二进制数据',
  raw_ocr_result  TEXT          COMMENT 'AI原始识别结果(JSON)',
  created_at      DATETIME      DEFAULT CURRENT_TIMESTAMP,
  updated_at      DATETIME      DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  INDEX idx_invoice_date (invoice_date),
  INDEX idx_seller_name (seller_name),
  INDEX idx_buyer_name (buyer_name),
  INDEX idx_invoice_number (invoice_number)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COMMENT='发票信息表';
