## node模版渲染服务

- 使用纯ts构建，类型严格帮助代码不容易出错
- 使用grpc连接后端服务，单连接支持多请求并发
- 使用typedi使用注解支持依赖注入

#### 目录注释
```
├── config - 服务地址配置
├── controller - 路由处理
├── infrastructure - 基建 数据源API等
├── middleware - 中间件
├── service - 业务处理
    ├── checkout - 支付相关
    ├── customize - 自定义页面
    ├── lang - 宏
    ├── order - 订单
    ├── product - 商品
    ├── render - 业务聚合，缓存处理
├── index.ts - 启动程序
├── vendor - 依赖
├── package.json
├── Dockerfile
├── tsconfig.json
└── nodemon.json
```


#### 快捷启动

```
npx ts-node index.ts
```

#### 访问

```
curl "127.0.0.1:3000/order/324342424?id=1" -v
```

## 库说明

typedi
routing-controllers

- [x] 选中的复选框
