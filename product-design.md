# 交易所历史差价监控系统 - 产品设计文档

## 1. 项目概述

### 1.1 项目名称
交易所历史差价监控系统 (Price Arbitrage History Monitor)

### 1.2 项目目标
开发一个能够监控两个不同交易所同一交易对历史价差的系统，帮助用户分析套利机会和历史趋势。

### 1.3 核心功能
- 获取两个交易所同一交易对的历史价格数据
- 计算并展示5分钟级别的价差曲线
- 通过折线图可视化展示价差趋势

## 2. 系统架构

### 2.1 技术栈
- **前端**: React + TypeScript + Ant Design
- **后端**: Node.js + Express
- **数据可视化**: Ant Design Charts
- **交易所API**: CCXT库 (统一交易所接口)
- **支持交易所**: Binance, OKX, Bybit, Huobi, KuCoin 等

### 2.2 系统架构图
```
┌─────────────────┐    HTTP请求    ┌─────────────────┐    CCXT调用   ┌─────────────┐
│                 │ ──────────────> │                 │ ─────────────> │             │
│   前端应用       │                │   后端服务       │                │  各交易所    │
│   React + TS    │ <────────────── │   Node.js       │ <───────────── │   API接口   │
│   Ant Design    │    响应数据     │   Express       │    历史数据    │             │
│                 │                │    + CCXT       │                │             │
└─────────────────┘                └─────────────────┘                └─────────────┘
                                             │
                                             │
                                   ┌─────────────────┐
                                   │  CCXT 统一接口   │
                                   │ • Binance       │
                                   │ • OKX           │
                                   │ • Bybit         │
                                   │ • Huobi         │
                                   │ • KuCoin        │
                                   └─────────────────┘
```

## 3. 功能设计

### 3.1 核心功能
1. **交易所选择**
   - 用户选择A交易所
   - 用户选择B交易所
   - 输入或选择交易对

2. **数据获取与计算**
   - 获取A交易所历史价格数据
   - 获取B交易所历史价格数据
   - 计算绝对价差: B价格 - A价格
   - 计算价差百分比: (B价格 - A价格) / A价格 * 100
   - 聚合为5分钟级别数据

3. **数据展示**
   - 折线图展示价差百分比曲线
   - 支持切换展示绝对价差和价差百分比
   - 显示最大价差、最小价差、平均价差（绝对值和百分比）
   - 显示数据时间范围

### 3.2 用户界面设计
```
┌─────────────────────────────────────────────────────────────┐
│                        交易所价差监控                        │
├─────────────────────────────────────────────────────────────┤
│  A交易所: [下拉选择]    B交易所: [下拉选择]                   │
│  交易对: [输入框]      [查询按钮]                           │
├─────────────────────────────────────────────────────────────┤
│  [切换按钮: 绝对价差 | 价差百分比]                           │
│                    价差趋势图                               │
│  ┌─────────────────────────────────────────────────────────┐ │
│  │         折线图 (Ant Design Charts)                     │ │
│  │  Y轴: 价差百分比(%) 或 绝对价差  X轴: 时间              │ │
│  └─────────────────────────────────────────────────────────┘ │
├─────────────────────────────────────────────────────────────┤
│  统计信息:                                                   │
│  • 最大价差: xxx (x.xx%)  最小价差: xxx (-x.xx%)            │
│  • 平均价差: xxx (x.xx%)                                    │
│  • 数据时间范围: yyyy-mm-dd 至 yyyy-mm-dd                   │
└─────────────────────────────────────────────────────────────┘
```

## 4. 数据模型设计

### 4.1 请求参数
```typescript
interface PriceDiffRequest {
  exchangeA: string;      // A交易所名称 (支持: binance, okx, bybit, huobi, kucoin等)
  exchangeB: string;      // B交易所名称 (支持: binance, okx, bybit, huobi, kucoin等)
  symbol: string;         // 交易对符号，如 'BTC/USDT', 'ETH/USDT'
  timeFrame?: string;     // 时间框架，默认5分钟
  startTime?: number;     // 开始时间戳 (可选，默认为当前时间-24小时)
  endTime?: number;       // 结束时间戳 (可选，默认为当前时间)
}
```

### 4.2 响应数据
```typescript
interface PriceDiffResponse {
  success: boolean;
  data: {
    symbol: string;           // 交易对
    timeFrame: string;        // 时间框架
    timeRange: {
      startTime: number;      // 开始时间戳
      endTime: number;        // 结束时间戳
    };
    dataPoints: DataPoint[];  // 数据点列表
    statistics: {
      maxDiff: number;        // 最大价差
      minDiff: number;        // 最小价差
      avgDiff: number;        // 平均价差
      maxDiffPercent: number; // 最大价差百分比
      minDiffPercent: number; // 最小价差百分比
      avgDiffPercent: number; // 平均价差百分比
    };
  };
  message?: string;
}

interface DataPoint {
  timestamp: number;         // 时间戳
  priceA: number;           // A交易所价格
  priceB: number;           // B交易所价格
  priceDiff: number;        // 绝对价差 (priceB - priceA)
  priceDiffPercent: number; // 价差百分比 ((priceB - priceA) / priceA * 100)
}
```

## 5. API接口设计

### 5.1 价差查询接口
```
GET /api/price-diff

请求参数:
- exchangeA: A交易所ID (如: binance, okx, bybit, huobi, kucoin)
- exchangeB: B交易所ID (如: binance, okx, bybit, huobi, kucoin)
- symbol: 交易对符号 (如: BTC/USDT, ETH/USDT)
- timeFrame: 时间框架 (可选，默认5m)
- startTime: 开始时间戳 (可选，默认为当前时间-24小时)
- endTime: 结束时间戳 (可选，默认为当前时间)

支持的交易所列表:
- binance: 币安
- okx: OKX
- bybit: Bybit
- huobi: 火币
- kucoin: 库币

响应格式:
{
  "success": true,
  "data": {
    "symbol": "BTC/USDT",
    "timeFrame": "5m",
    "timeRange": {
      "startTime": 1699037056789,
      "endTime": 1699123456789
    },
    "dataPoints": [
      {
        "timestamp": 1699123456789,
        "priceA": 43250.5,
        "priceB": 43245.2,
        "priceDiff": -5.3,
        "priceDiffPercent": -0.0123
      }
    ],
    "statistics": {
      "maxDiff": 25.6,
      "minDiff": -12.3,
      "avgDiff": 3.8,
      "maxDiffPercent": 0.0589,
      "minDiffPercent": -0.0284,
      "avgDiffPercent": 0.0088
    }
  }
}
```

## 6. 前端组件设计

### 6.1 主要组件
1. **App.tsx**: 主应用组件
2. **ExchangeSelector.tsx**: 交易所选择器组件
3. **SymbolInput.tsx**: 交易对输入组件
4. **PriceDiffChart.tsx**: 价差图表组件
5. **StatisticsDisplay.tsx**: 统计信息展示组件

### 6.2 状态管理
```typescript
interface AppState {
  exchangeA: string;
  exchangeB: string;
  symbol: string;
  priceDiffData: DataPoint[] | null;
  loading: boolean;
  error: string | null;
}
```

## 7. 开发计划

### 7.1 第一阶段 (后端开发)
1. 搭建Node.js + Express基础框架
2. 集成CCXT库，配置支持的交易所
3. 实现交易所历史价格数据获取模块
4. 开发价差计算和数据聚合逻辑
5. 创建REST API接口
6. 添加错误处理和数据验证
7. 实现数据缓存机制

### 7.2 第二阶段 (前端开发)
1. 创建React + TypeScript项目
2. 配置Ant Design组件库
3. 开发交易所选择和交易对输入界面
4. 实现图表展示功能
5. 添加统计信息展示

### 7.3 第三阶段 (集成测试)
1. 前后端集成测试
2. 数据准确性验证
3. 性能优化
4. 用户体验优化

## 8. 技术考虑

### 8.1 数据获取策略
- **CCXT集成**: 使用 `ccxt` 库统一各交易所API接口，支持100+交易所
- **支持交易所**: Binance、OKX、Bybit、Huobi、KuCoin等主流交易所
- **数据缓存**: 实现Redis缓存机制，减少重复API调用，提高响应速度
- **限流处理**: 利用CCXT内置的限流机制，处理各交易所API调用频率限制
- **错误重试**: 实现指数退避重试策略，处理网络波动和API临时故障
- **数据验证**: 校验返回数据的完整性和准确性

### 8.2 数据处理
- 实现时间序列数据对齐算法
- 处理不同交易所的数据格式差异
- 数据聚合为5分钟级别

### 8.3 前端优化
- 图表性能优化，大数据量展示
- 响应式设计，适配不同屏幕尺寸
- 加载状态和错误处理

## 9. 部署方案

### 9.1 开发环境
- 前端: 本地开发服务器 (localhost:3000)
- 后端: 本地Node.js服务器 (localhost:8080)

### 9.2 生产环境
- 前端: 静态文件部署到CDN或Web服务器
- 后端: Node.js服务器部署到云平台

## 10. 风险评估

### 10.1 技术风险
- 交易所API稳定性问题
- 数据获取限制和配额
- 实时数据延迟

### 10.2 缓解措施
- 实现多数据源备份
- 添加数据缓存机制
- 提供清晰的错误提示

---

*此文档为MVP版本的设计方案，后续可根据用户反馈进行功能扩展和优化。*