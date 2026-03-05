const OpenAI = require('openai');
const fs = require('fs');
const path = require('path');
require('dotenv').config({ path: path.join(__dirname, '../../.env') });

const openai = new OpenAI({
  apiKey: process.env.OPENAI_API_KEY,
  baseURL: process.env.OPENAI_BASE_URL || 'https://api.openai.com/v1'
});

/**
 * 使用 GPT-4o-mini Vision 识别发票图片
 * @param {string} imagePath - 图片文件路径
 * @returns {object} 识别结果 JSON
 */
async function recognizeInvoice(imagePath) {
  const imageBuffer = fs.readFileSync(imagePath);
  const base64Image = imageBuffer.toString('base64');

  const ext = path.extname(imagePath).toLowerCase();
  const mimeMap = { '.jpg': 'jpeg', '.jpeg': 'jpeg', '.png': 'png', '.bmp': 'bmp', '.webp': 'webp' };
  const imageType = mimeMap[ext] || 'jpeg';

  const response = await openai.chat.completions.create({
    model: process.env.OPENAI_MODEL || 'claude-haiku-4-5-20251001',
    messages: [
      {
        role: 'user',
        content: [
          {
            type: 'text',
            text: `请识别这张中国发票图片，提取以下信息并严格以JSON格式返回（不要包含任何markdown标记、代码块或其他文字，只返回纯JSON）：
{
  "invoice_code": "发票代码",
  "invoice_number": "发票号码",
  "invoice_date": "开票日期(YYYY-MM-DD格式)",
  "invoice_type": "发票类型(如：增值税电子普通发票、增值税专用发票等)",
  "buyer_name": "购买方名称",
  "buyer_tax_no": "购买方纳税人识别号",
  "seller_name": "销售方名称",
  "seller_tax_no": "销售方纳税人识别号",
  "amount": 金额数字(不含税),
  "tax_amount": 税额数字,
  "total_amount": 价税合计数字,
  "remarks": "备注信息"
}
注意事项：
1. 如果某个字段无法识别，设为null
2. 金额字段必须是数字类型，不要带单位和符号
3. 日期必须是YYYY-MM-DD格式
4. 只返回纯JSON对象，不要用\`\`\`包裹，不要有任何前缀或后缀文字`
          },
          {
            type: 'image_url',
            image_url: {
              url: `data:image/${imageType};base64,${base64Image}`,
              detail: 'high'
            }
          }
        ]
      }
    ],
    max_tokens: 1000,
    temperature: 0
  });

  const content = response.choices[0].message.content;
  // 兼容处理：去除可能的 markdown 代码块包裹
  const jsonStr = content.replace(/```json\s*/g, '').replace(/```\s*/g, '').trim();
  return JSON.parse(jsonStr);
}

module.exports = { recognizeInvoice };
