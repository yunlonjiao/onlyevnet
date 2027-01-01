# 全量验收：损坏PNG解码错误英文化 → 中文统一提示（.90）

- 2027-01-01；线上 `.89` 发现，`.90` 修复部署；test账号原件。本轮没有提交社团/报名，测后收集恢复关闭、entries仍3。

## 复现损坏PNG

- 生成 `broken.png`（52bytes：PNG签名 + 截断/伪造IHDR/数据）。
- 先通过admin原项目「社团收集」确认从已关闭→收集中，API open=true。匿名390打开收集链接，选broken.png作为社团logo（不填名称/不提交）。
- `.89` 行为：约3s后表单出现英文浏览器原文 `The source image could not be decoded.`；无上传请求（resps=[]），0业务console/pageerror，表单保留。功能正确拦截但中文产品界面出现英文错误，属于小的用户可见本地化不一致。
- 根因：共享 `studio/shared/image-webp.js` 的 createImageBitmap 解码失败抛原生英文；`studio/shared/public-form-image.js` 的 uploadPublicFormImage直接透传。它不是格式内容校验的中文错误（那个路径仍正常）。

## 修复 `.90`

- `studio/shared/public-form-image.js`：在 `convertImageToWebp` 外只捕获 message 匹配 `could not be decoded|invalid image|decode` 的解码失败，转为 `图片已损坏或无法解码，请换一张图片`；其他错误（如「文件内容不是受支持的…」「图片转换后仍超过5MB…」）原样 rethrow，不改变有效上传或已知校验。
- 版本升 Worker `7.28.90` / Studio `8.54.90`；提交 `0546eced`；Worker version `07196940-13cb-4ec7-8a97-6458d87bbebd`，回滚 `.89` `e3eefc4e-dd78-4cdc-b86e-bb1e4308c0f4`，D1备份 `d1-2027-01-01_133156.sql`；wrapper/health/schema20通过。

## `.90` 生产回归

- 再次打开收集（API验证open=true）→匿名选择同一broken.png：显示中文 `图片已损坏或无法解码，请换一张图片`；无上传请求/0业务错误；未提交。收集关闭后API确认open=false、entries仍3（D/B/A）。
- 有效小PNG `oe-red.png` 冒烟：成功发出 `201 POST` 图片上传，无错误；随后收集再次恢复关闭、entries3。证明catch不误伤正常图片。
- 未改其它错误处理/格式限制；合法图片上传、缩略图、转码实测此前通过。
