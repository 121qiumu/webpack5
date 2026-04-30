const baseConfig = require("./webpack.base");
const { merge } = require("webpack-merge");
const MiniCssExtractPlugin = require("mini-css-extract-plugin");
const CssMinimizerPlugin = require("css-minimizer-webpack-plugin");
const TerserPlugin = require("terser-webpack-plugin");
const { BundleAnalyzerPlugin } = require("webpack-bundle-analyzer");

/**
 * 当前应用环境
 * APP_ENV=test/prod
 */
const APP_ENV = process.env.APP_ENV || "prod";
/**
 * 当前资源模式
 * APP_MODE=NOCDN 表示不用 CDN
 */
const APP_MODE = process.env.APP_MODE || "CDN";
// 是否开启包分析
const isAnalyze = process.env.ANALYZE === "true";

/**
 * 根据不同环境生成 publicPath
 *
 * 企业项目常见场景：
 * - 测试环境：资源从测试域名加载
 * - 生产 CDN：资源从 CDN 域名加载
 * - 生产 NOCDN：资源从当前站点相对路径加载
 */
function getPublicPath() {
  if (APP_MODE === "NOCDN") {
    return "/";
  }

  if (APP_ENV === "test") {
    return "https://test-cdn.xxx.com/admin/";
  }

  return "https://cdn.xxx.com/admin/";
}

module.exports = merge(baseConfig, {
  /**
   * production 模式
   * webpack 会默认开启压缩、tree shaking 等生产优化
   */
  mode: "development",
  devtool: false,

  output: {
    filename: "js/[name].[contenthash:8].js",
    chunkFileName: "js/[name].[contenthash:8].js",
    publicPath: getPublicPath(),
  },

  module: {
    rules: [
      {
        test: /\.css$/,
        use: [MiniCssExtractPlugin.loader, "css-loader"],
      },
      {
        test: /\.less$/,
        use: [MiniCssExtractPlugin.loader, "css-loader", "less-loader"],
      },
    ],
  },

  optimization: {
    minimize: true,
    minimizer: [
      new TerserPlugin({
        /**
         * 多进程压缩，提升构建速度
         */
        parallel: true,

        terserOptions: {
          compress: {
            /**
             * 生产环境删除 console
             * 注意：
             * 如果项目中 console.error 用于线上排查，不建议全部删除
             */
            drop_console: true,

            /**
             * 删除 debugger
             */
            drop_debugger: true,
          },

          format: {
            /**
             * 删除注释
             */
            comments: false,
          },
        },

        /**
         * 不把注释抽成单独 license 文件
         */
        extractComments: false,
      }),
      new CssMinimizerPlugin(),
    ],
    runtimeChunk: true,
    moduleIds: "deterministic",
    splitChunks: {
      /**
       * all 表示同步和异步代码都参与拆包
       */
      chunks: "all",

      /**
       * 单个 chunk 最小体积
       * 太小没必要拆，否则请求数会很多
       */
      minSize: 20 * 1024,

      /**
       * 单个 chunk 最大体积建议
       * 超过后 webpack 会尝试继续拆分
       */
      maxSize: 500 * 1024,

      /**
       * 最少被引用多少次才会拆
       */
      minChunks: 1,

      /**
       * 入口页面最大并行请求数
       */
      maxInitialRequests: 30,

      /**
       * 异步加载最大并行请求数
       */
      maxAsyncRequests: 30,

      /**
       * 分组规则
       */
      cacheGroups: {
        /**
         * Vue 核心包
         * 变化非常少，适合单独拆出来长期缓存
         */
        vue: {
          name: "chunk-vue",
          test: /[\\/]node_modules[\\/](vue|vue-router|pinia)[\\/]/,
          priority: 50,
          chunks: "all",
        },

        /**
         * UI 组件库
         * Element Plus 一般体积较大，单独拆包
         */
        elementPlus: {
          name: "chunk-element-plus",
          test: /[\\/]node_modules[\\/](element-plus|@element-plus)[\\/]/,
          priority: 40,
          chunks: "all",
        },

        /**
         * 图表库
         * 后台 dashboard 常见大包
         * 单独拆出来，避免影响主业务包
         */
        echarts: {
          name: "chunk-echarts",
          test: /[\\/]node_modules[\\/](echarts|zrender)[\\/]/,
          priority: 35,
          chunks: "all",
        },

        /**
         * 工具库
         */
        utils: {
          name: "chunk-utils",
          test: /[\\/]node_modules[\\/](axios|lodash-es|dayjs)[\\/]/,
          priority: 30,
          chunks: "all",
        },

        /**
         * 其他 node_modules
         */
        vendors: {
          name: "chunk-vendors",
          test: /[\\/]node_modules[\\/]/,
          priority: 10,
          chunks: "all",
        },

        /**
         * 业务公共代码
         * 比如多个页面共同引用的工具函数、公共组件
         */
        common: {
          name: "chunk-common",

          /**
           * 至少被 2 个模块引用才抽离
           */
          minChunks: 2,

          priority: 5,

          /**
           * 复用已有 chunk，避免重复打包
           */
          reuseExistingChunk: true,
        },
      },
    },
  },

  plugins: [
    new CssMinimizerPlugin({
      filename: "css/[name].[contenthash:8].css",
      chunkFileName: "css/[name].[contenthash:8].css",
    }),
    isAnalyze &&
      new BundleAnalyzerPlugin({
        analyzerMode: "static",
        reportFilename: "bundle-report.html",
        openAnalyzer: false,
      }),
  ].filter(Boolean),

  /**
   * 性能提示
   * 超过这个体积时给 warning
   * 不建议直接设成 false，否则容易忽略大包问题
   */
  performance: {
    hints: "warning",

    /**
     * 单个资源超过 500KB 提醒
     */
    maxAssetSize: 500 * 1024,

    /**
     * 入口总资源超过 1MB 提醒
     */
    maxEntrypointSize: 1024 * 1024,
  },
});
