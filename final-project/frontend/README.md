# 前端(看图说话儿童益智平台)

基于 uniapp + Vue3 开发。家长输入描述 → 生成提示词 → 生成图片 → 儿童写短文 → AI 评分。

## 目录说明

```
frontend/
├── api/          # 所有后端请求集中在这里(request.js 封装请求,index.js 列接口)
├── pages/        # 页面(主流程在 pages/index/index.vue)
├── components/   # 可复用组件
├── utils/        # 工具函数
├── static/       # 静态资源
└── store/        # (可选)pinia 全局状态
```

## 启动

用 HBuilderX 打开本目录,运行到浏览器或手机。

## 接后端

后端地址在 `api/request.js` 的 `BASE_URL` 里,改成后端实际地址即可。

后端接口见根目录 `../docs/API_DOCUMENTATION.md`。
