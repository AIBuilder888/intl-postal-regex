# intl-postal-regex

轻量、零依赖的国际邮政编码正则集合与 TypeScript 校验工具，内置 **32 个国家/地区** 的格式规则（包含香港、阿联酋、澳门、卡塔尔等免邮编地区处理），可直接作为 npm 包发布，或复制 `validate.ts` / `patterns.json` 到你的结账表单与 QA 脚本中使用。

## 目录内容

- `patterns.json` — 32 个国家/地区的邮编正则、格式说明、前导零标记、合法与非法示例。
- `validate.ts` — 零依赖 TypeScript 校验函数，自动执行 `.trim().toUpperCase()` 与免邮编地区放行。
- `validate.test.ts` — 基于 Node 内置 `node:test` 的单元测试（覆盖所有示例、前导零、大小写与空白归一化、免邮编地区）。
- `gist/intl-postal-regex.ts` — 精简版单文件代码片段，适合直接粘贴到 GitHub Gist 收藏或分享。

## 安装与使用

### 方式一：直接复制文件

将 `patterns.json` 和 `validate.ts` 复制到你的项目中即可使用，无需安装任何第三方依赖。

### 方式二：作为 npm 包使用

```bash
npm install intl-postal-regex
```

```ts
import {
  validatePostalCode,
  isValidPostalCode,
  normalizePostalCode,
  isPostalCodeRequired,
} from './validate';

// 1. 基础校验（自动 trim + 大写 + 多余空格折叠）
validatePostalCode('GB', '  sw1a   1aa ');
// => { valid: true, status: 'valid', countryCode: 'GB', normalized: 'SW1A 1AA', ... }

// 2. 保留前导零
isValidPostalCode('US', '02138'); // true
isValidPostalCode('US', '2138');  // false

// 3. 免邮编地区放行（HK / AE / MO / QA）
isPostalCodeRequired('HK'); // false
validatePostalCode('HK', '');
// => { valid: true, status: 'exempt', countryCode: 'HK', normalized: '', ... }
validatePostalCode('AE', 'N/A');
// => { valid: true, status: 'exempt', countryCode: 'AE', normalized: 'N/A', ... }

// 4. 仅做归一化
normalizePostalCode('  k1a   0b1 '); // 'K1A 0B1'
```

## 运行单元测试

```bash
npx tsx --test validate.test.ts
```

## 结账表单与正则校验的常见坑

1. **前导零丢失（Leading Zero Loss）**  
   美国东北部（如 `02138`）、新加坡（`018956`）、意大利（`00100`）、德国东部（`01067`）、日本北海道（`060-0001`）、韩国首尔（`03084`）、澳大利亚北领地（`0800`）都有前导零。如果后端/数据库/Excel 把邮编转成 `number` 或 `INT`，`02138` 会变成 `2138`，导致正则校验失败、快递面单报错。**务必全程按字符串处理。**

2. **禁用 `<input type="number">`**  
   数字输入框会自动吞掉前导零、禁止输入连字符（如 `100-0001`、`00-950`）与字母（如 `SW1A 1AA`、`K1A 0B1`），还会触发滚轮误改值。请始终使用：
   ```html
   <input type="text" inputmode="text" autocomplete="postal-code" />
   ```

3. **忘记 `.trim().toUpperCase()` 归一化**  
   移动端输入法常在结尾自动补空格，英国/加拿大/荷兰/爱尔兰用户也常输入小写字母。直接跑大写正则会误杀大量真实订单，应先做 `trim().toUpperCase()` 再校验。

4. **误把免邮编国家设为必填**  
   中国香港（`HK`）、阿联酋（`AE`）、中国澳门（`MO`）、卡塔尔（`QA`）等地区没有强制邮政编码系统。结账页应根据国家动态隐藏或改为选填，并在校验层直接放行空值、`N/A` 等占位值。

5. **把过严正则锁死在前端**  
   正则适合做轻量格式提示，不应拦截合法的特殊格式（例如英国 `GIR 0AA`、爱尔兰 `D6W`、台湾 3 位/5 位/6 位混合格式）。

## 推荐 GitHub Topics

```text
regex postal-code validation checkout qa address ecommerce typescript i18n zero-dependency
```

使用 GitHub CLI 快速设置 topics 与创建 Gist：

```bash
gh repo edit --add-topic regex,postal-code,validation,checkout,qa,address,ecommerce,typescript
gh gist create gist/intl-postal-regex.ts --public -d "intl-postal-regex: lightweight TypeScript postal code validator (20+ countries + HK/AE exemptions)"
```

## 参考链接

- 完整格式说明 → https://globaladdressgen.com/guides/postal-code-regex
- 在线生成测试数据验证正则 → https://globaladdressgen.com/random-address-generator
