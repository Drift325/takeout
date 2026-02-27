// c:\Users\86183\Desktop\houduan\routes\users.js
const fs = require('fs')
const xlsx = require('node-xlsx')
const express = require("express");
const router = express.Router();
var multer = require("multer");

const { query } = require('./db/conn');

const {IP, PORT, EXTERNAL_IP} = require('../utils/common')


/**
 * 设置CROS允许跨域
 */
router.all("*", (req, res, next) => {
  res.setHeader("Access-Control-Allow-Origin", "*");
  res.setHeader("Access-Control-Allow-Headers", "authorization");
  next();
});

/**
 * 头像上传
 */
const storage = multer.diskStorage({
  destination: "public/upload/imgs/acc_img", //
  filename: function (req, file, cb) {
    const fileFormat = file.originalname.split(".");
    const filename = new Date().getTime();
    cb(null, filename + "." + fileFormat[fileFormat.length - 1]); // 拼接文件名
  },
});

const upload = multer({
  storage,
});

/* 头像上传接口 */
router.post("/avatar_upload", upload.single("file"), (req, res) => {
  let { filename } = req.file;
  res.send({ code: 0, msg: "上传成功!", imgUrl: filename });
});

/**
 * token鉴权
 */
const jwt = require("jsonwebtoken");
const expressJwt = require("express-jwt");
const secretKey = "houpu";

router.use(
  expressJwt({
    secret: secretKey,
  }).unless({
    path: ["/users/checkLogin", "/users/avatar_upload", "/users/acc_upload", "/users/download"], // 不需要验证token的地址
  })
);

// 拦截器
router.use(function (err, req, res, next) {
  if (err.name === "UnauthorizedError") {
    res.status(401).send({ code: 401, msg: "无效的token" });
  }
});

/**
 * 登录请求
 */
router.post("/checkLogin", (req, res) => {
  let { account, password } = req.body;
  if (!(account && password)) {
    res.send({ code: 5001, msg: "参数错误!" });
    return;
  }
  const sql = `select * from users where account="${account}" and password="${password}"`;
  query(sql, (err, data) => {
    if (err) throw err;
    if (data.length) {
      const userInfo = { ...data[0] };
      const token =
        "Bearer " +
        jwt.sign(userInfo, secretKey, {
          expiresIn: 60 * 60 * 7 * 24,
        });

      let role;
      if (data[0].userGroup === "超级管理员") {
        role = "super";
      } else {
        role = "normal";
      }

      res.send({
        code: 0,
        msg: "欢迎你，登录成功",
        token,
        role,
      });
    } else {
      res.send({ code: 1, msg: "登录失败，请检查用户名或密码" });
    }
  });
});

/**
 * 当前角色
 */
router.get("/role", (req, res) => {
  let role;
  if (req.user.userGroup === "超级管理员") {
    role = "super";
  } else {
    role = "normal";
  }
  res.send({ role });
});

/**
 * 添加账号
 */
router.post("/add", (req, res) => {
  let { account, password, userGroup } = req.body;

  if (account === 'admin' || account === 'guest') {
    res.send({ code: 5001, msg: "不允许创建admin和guest!" });
    return;
  }
  if (!(account && password && userGroup)) {
    res.send({ code: 5001, msg: "参数错误!" });
    return;
  }
  const sql = `insert into users(account, password, userGroup, imgUrl) values("${account}", "${password}", "${userGroup}", "default.jpg")`;
  query(sql, (err, data) => {
    if (err) throw err;
    if (data.affectedRows > 0) {
      res.send({ code: 0, msg: "添加账号成功!" });
    } else {
      res.send({ code: 1, msg: "添加账号失败!" });
    }
  });
});

/**
 * 上传帐号
 */
const accStorage = multer.diskStorage({
  destination: "public/upload/xlsx",
  filename: function (req, file, cb) {
    const fileFormat = file.originalname.split(".");
    const filename = new Date().getTime();
    cb(null, filename + "." + fileFormat[fileFormat.length - 1]); // 拼接文件名
  },
});

const accUpload = multer({
  storage: accStorage,
});

/* 上传帐号接口 */
router.post("/acc_upload", accUpload.single("file"), (req, res) => {
  let { path, filename } = req.file;
  if (
    !filename.endsWith("xls") &&
    !filename.endsWith("xlsx")
  ) {
    return res.send({ code: 5001, msg: "请上传xls或xlsx格式的文件" });
  }
  let data = xlsx.parse(path)[0].data
  data = data.filter(((v, i) => i !== 0 && v[0] )).map(v => {
    return `("${v[0]}", "${v[1]}", "${v[2]}", "default.jpg")`
  })
  
  const sql = `insert into users(account, password, userGroup, imgUrl) values ${data.join(',')};`;
  query(sql, (err, data) => {
    if (err) throw err;
    if (data.affectedRows > 0) {
      res.send({ code: 0, msg: "导入帐号成功!" });
    } else {
      res.send({ code: 1, msg: "导入帐号失败!" });
    }
  });
});

/** 导出帐号接口 */
router.get("/download", (req, res) => {
  let { currentPage, pageSize } = req.query;
  if (!(currentPage && pageSize)) {
    res.send({ code: 5001, msg: "参数错误!" });
    return;
  }
  let sql = `select id,ctime,password,account,userGroup,imgUrl from users`;
  let total;
  query(sql, (err, data) => {
    if (err) throw err;
    total = data.length;

    let n = (currentPage - 1) * pageSize;
    sql += ` order by id desc limit ${n}, ${pageSize}`;
      let arr = [
        ['ID', '帐号', '密码', '用户角色']
      ]
      data.forEach(item => {
        arr.push([item.id, item.account, item.password, item.userGroup])
      })
      let excelData = [
      // 第一个sheet内容
      {
        name: "帐号", // 给第一个sheet指名字 
        data: arr
      }
      ]
      const filename = `users${Date.now()}.xlsx`
      fs.writeFileSync(`public/upload/xlsx/${filename}`,xlsx.build(excelData),"binary");
      res.send({code: 0, url: `http://${EXTERNAL_IP}:${PORT}/upload/xlsx/${filename}`})
  });
});

/**
 * 获取账号列表
 */
router.get("/list", (req, res) => {
  let { currentPage, pageSize } = req.query;
  if (!(currentPage && pageSize)) {
    res.send({ code: 5001, msg: "参数错误!" });
    return;
  }
  let sql = `select id,ctime,account,userGroup,imgUrl from users`;
  let total;
  query(sql, (err, data) => {
    if (err) throw err;
    total = data.length;

    let n = (currentPage - 1) * pageSize;
    sql += ` order by id desc limit ${n}, ${pageSize}`;
    query(sql, (err, data) => {
      if (err) throw err;
      res.send({
        total,
        data,
      });
    });
  });
});

/**
 * 删除账号
 */
router.get("/del", (req, res) => {
  let { id } = req.query;
  console.log(id, req.user, parseInt(id) == req.user.id, req.user.account === 'admin')
  if (req.user.account === 'admin' && parseInt(id) === req.user.id) {
    res.send({ code: 5001, msg: "不允许删除admin和guest!" });
    return;
  }
  if (!id) {
    res.send({ code: 5001, msg: "参数错误!" });
    return;
  }
  const sql = `delete from users where id = ${id}`;
  query(sql, (err, data) => {
    if (err) throw err;
    if (data.affectedRows > 0) {
      res.send({ code: 0, msg: "删除成功!" });
    } else {
      res.send({ code: 1, msg: "删除失败!" });
    }
  });
});

/* 批量删除 */
router.get("/batchdel", (req, res) => {
  let { ids } = req.query;
  if (req.user.account === 'admin' && ids.includes(req.user.id)) {
    res.send({ code: 5001, msg: "不允许删除admin和guest!" });
    return;
  }
  if (!ids) {
    res.send({ code: 5001, msg: "参数错误!" });
    return;
  }

  const sql = `delete from users where id in (${JSON.parse(ids).join(",")})`;
  query(sql, (err, data) => {
    if (err) throw err;
    if (data.affectedRows > 0) {
      res.send({
        code: 0,
        msg: "批量删除成功!",
      });
    } else {
      res.send({
        code: 1,
        msg: "批量删除失败!",
      });
    }
  });
});

/**
 * 修改账号
 */
router.post("/edit", (req, res) => {
  let { account, userGroup, id } = req.body;
  if (!(account && userGroup && id)) {
    res.send({ code: 5001, msg: "参数错误!" });
    return;
  }
  const sql = `update users set account="${account}", userGroup="${userGroup}" where id=${id}`;
  query(sql, (err, data) => {
    if (err) throw err;
    if (data.affectedRows > 0) {
      res.send({
        code: 0,
        msg: "修改账号成功!",
      });
    }
  });
});

/* 验证旧密码是否正确 */
router.get("/checkoldpwd", (req, res) => {
  let { oldPwd } = req.query;
  if (!oldPwd) {
    res.send({ code: 5001, msg: "参数错误!" });
    return;
  }
  if (oldPwd === req.user.password) {
    res.send({ code: "00", msg: "旧密码正确" });
  } else {
    res.send({ code: "11", msg: "原密码错误" });
  }
});

/* 修改密码 */
router.post("/editpwd", (req, res) => {
  let { newPwd } = req.body;
  if (!newPwd) {
    res.send({ code: 5001, msg: "参数错误!" });
    return;
  }
  const sql = `update users set password="${newPwd}" where id=${req.user.id}`;
  query(sql, (err, data) => {
    if (err) throw err;
    if (data.affectedRows > 0) {
      res.send({ code: 0, msg: "修改密码成功，请重新登录!" });
    } else {
      res.send({ code: 1, msg: "修改密码失败!" });
    }
  });
});

/* 个人中心 */
router.get("/info", (req, res) => {
  const sql = `select id,ctime,account,userGroup,imgUrl from users where id=${req.user.id}`;
  query(sql, (err, data) => {
    if (err) throw err;
    if (data.length) {
      data[0].imgUrl =
        `http://${EXTERNAL_IP}:${PORT}/upload/imgs/acc_img/${data[0].imgUrl}`;
      res.send({ accountInfo: data[0] });
    }
  });
});

/* 修改用户头像 */
router.get("/avataredit", (req, res) => {
  let { imgUrl } = req.query;
  if (!imgUrl) {
    res.send({ code: 5001, msg: "参数错误!" });
    return;
  }
  const sql = `update users set imgUrl="${imgUrl}" where id=${req.user.id}`;
  query(sql, (err, data) => {
    if (err) throw err;
    if (data.affectedRows > 0) {
      res.send({ code: 0, msg: "修改头像成功!" });
    } else {
      res.send({ code: 1, msg: "修改头像失败!" });
    }
  });
});

module.exports = router;