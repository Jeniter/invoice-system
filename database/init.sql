-- 发票识别智能管理系统 - 数据库初始化脚本
-- 创建时间: 2026-03-02

CREATE DATABASE IF NOT EXISTS invoice_system
  DEFAULT CHARACTER SET utf8mb4
  COLLATE utf8mb4_unicode_ci;

USE invoice_system;

CREATE TABLE IF NOT EXISTS invoices (
  id              INT AUTO_INCREMENT PRIMARY KEY,
  `发票代码`       VARCHAR(50)   COMMENT '发票代码',
  `发票号码`       VARCHAR(50)   COMMENT '发票号码',
  `开票日期`       DATE          COMMENT '开票日期',
  `发票类型`       VARCHAR(50)   COMMENT '发票类型(增值税普通/专用发票等)',
  `购买方名称`     VARCHAR(200)  COMMENT '购买方名称',
  `购买方税号`     VARCHAR(50)   COMMENT '购买方纳税人识别号',
  `销售方名称`     VARCHAR(200)  COMMENT '销售方名称',
  `销售方税号`     VARCHAR(50)   COMMENT '销售方纳税人识别号',
  `不含税金额`     DECIMAL(12,2) DEFAULT 0.00 COMMENT '金额(不含税)',
  `税额`          DECIMAL(12,2) DEFAULT 0.00 COMMENT '税额',
  `价税合计`       DECIMAL(12,2) DEFAULT 0.00 COMMENT '价税合计',
  `备注`          TEXT          COMMENT '备注',
  `图片路径`       VARCHAR(500)  COMMENT '图片本地存储路径',
  `图片数据`       LONGBLOB      COMMENT '图片二进制数据',
  `AI识别结果`     TEXT          COMMENT 'AI原始识别结果(JSON)',
  `创建时间`       DATETIME      DEFAULT CURRENT_TIMESTAMP,
  `更新时间`       DATETIME      DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  INDEX idx_invoice_date (`开票日期`),
  INDEX idx_seller_name (`销售方名称`),
  INDEX idx_buyer_name (`购买方名称`),
  INDEX idx_invoice_number (`发票号码`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COMMENT='发票信息表';
