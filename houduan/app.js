// app.js
var createError = require('http-errors');
var express = require('express');
var path = require('path');
var cookieParser = require('cookie-parser');
var logger = require('morgan');

// 引入路由模块
var indexRouter = require('./routes/index');
var usersRouter = require('./routes/users');
var goodsRouter = require('./routes/goods');
var orderRouter = require('./routes/order');
var shopRouter = require('./routes/shop');

const {IP, PORT} = require('./utils/common')

var app = express(); // ✅ 只声明一次

// view engine setup
app.set('views', path.join(__dirname, 'views'));
app.set('view engine', 'ejs');

app.use(logger('dev'));
app.use(express.json());
app.use(express.urlencoded({ extended: false }));
app.use(cookieParser());
app.use(express.static(path.join(__dirname, 'public')));

// 路由
app.use('/', indexRouter);
app.use('/users', usersRouter);
app.use('/goods', goodsRouter)
app.use('/order', orderRouter)
app.use('/shop', shopRouter)

// ✅ 新增测试接口（不要重复声明 app）
app.get('/api/account/list', (req, res) => {
  res.json({
    code: 0,
    msg: 'success',
    data: [
      { id: 1, username: 'admin', role: '管理员' },
      { id: 2, username: 'user1', role: '普通用户' }
    ]
  })
})

// 添加统计路由
// 在商品统计接口后面添加订单统计接口
// app.js
// 修改商品统计接口路径

// catch 404 and forward to error handler
// ✅ 修改404处理逻辑，将前端路由指向index.html
app.use(function (req, res, next) {
  // 如果是API请求返回404
  if (req.path.startsWith('/api/')) {
    next(createError(404));
  } else {
    // 否则返回前端应用的入口文件
    res.sendFile(path.join(__dirname, 'public', 'index.html'));
  }
});

// error handler
app.use(function (err, req, res, next) {
  // set locals, only providing error in development
  res.locals.message = err.message;
  res.locals.error = req.app.get('env') === 'development' ? err : {};

  // render the error page
  res.status(err.status || 500);
  res.render('error');
});

// 监听端口（保留一个即可）
app.listen(PORT, () => {
  console.log(`服务器启动成功， 地址是: http://${IP}:${PORT}/`)
})

module.exports = app;