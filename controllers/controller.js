const {User, UserProfile, MerchantFood, Beverage, Order, Service} = require('../models')
const bcrypt = require('bcrypt');
const { where } = require('sequelize');
const{rupiah} = require('../helpers/helper') 
const { Op } = require('sequelize')
const nodemailer = require("nodemailer");

class Controller{
     static async home(req, res) {
        try {
            const {search} = req.query
            let data = await MerchantFood.findAll({
                include: Beverage
            })
            if(search){
                data = await MerchantFood.findAll({
                    include : Beverage,
                    where: {
                        name : {
                            [Op.iLike] : `%${search}%`
                        }
                    }
                })
            }
            const user = req.session.User;
            res.render('home',{data,user})
        } catch (error) {
            console.log(error);
            
            res.send(error)
        }
    }
     static async merchantFoodById(req,res){
        try {
            const{merchantId} = req.params
            const {msg} = req.query
            let data = await MerchantFood.findByPk(merchantId,{
                include:{model:Beverage}
            }) 
            res.render('merchantById', {data, rupiah, msg})
        } catch (error) {
            res.send(error)
        }
    }
    static async getMerchantAdd(req,res){
        try {
            const{errors} = req.query
            res.render('addMerchant', {errors})
        } catch (error) {
            res.send(error)
        }
    }
    static async postMerchantAdd(req,res){
        try {
            const {name, address, description, imageUrl} = req.body
            await MerchantFood.create({
                name, 
                address, 
                description, 
                imageUrl
            })
            console.log(req.body);
            
            res.redirect('/')
        } catch (error) {
            if(error.name === "SequelizeValidationError"){
                let errors = error.errors.map(el => el.message)
                res.redirect(`/add?errors=${errors}`)
            }else{
                res.send(error)
            } 
        }
    }
    static async getFoodAdd(req,res){
        try {
            const{errors} = req.query
            const {merchantId} = req.params
            let merchant = await MerchantFood.findByPk(merchantId)
            res.render('addFood', {merchant,errors})
        } catch (error) {
            console.log(error)
            res.send(error)
        }
    }
    static async postFoodAdd(req,res){
        try {
            const{merchantId} = req.params
            const {name, price, description, imageUrl, stock} = req.body
            await Beverage.create({
                name, 
                price,
                description, 
                imageUrl,
                stock,
                MerchantFoodId : merchantId
            })
            res.redirect(`/merchant/${merchantId}`)
        } catch (error) {
            const{merchantId} = req.params
            if(error.name === "SequelizeValidationError"){
                let errors = error.errors.map(el => el.message)
                res.redirect(`/merchant/${merchantId}/add?errors=${errors}`)
            }else{
                res.send(error)
            } 
        }
    }
    static async deleteFood(req,res){
        try {
            const {merchantId, beverageId} = req.params
            let beverage = await Beverage.findByPk(beverageId)
            await beverage.destroy()
            res.redirect(`/merchant/${merchantId}/?msg=Menu ${beverage.name} has been removed`)
        } catch (error) {
            console.log(error)
            res.send(error)
        }
    }
    static async getFoodEdit(req,res){
        try {
            const{errors} = req.query
            const {beverageId} = req.params
            // let merchant = await MerchantFood.findByPk(merchantId)
            let beverage = await Beverage.findByPk(beverageId,{
                include:MerchantFood
            })
            res.render('editFood', {beverage, errors})
        } catch (error) {
            console.log(error)
            res.send(error)
        }
    }
     static async postFoodedit(req,res){
        try {
            const{beverageId, merchantId} = req.params
            const {name, price, description, imageUrl, stock} = req.body
            let beverage = await Beverage.findByPk(beverageId)
            console.log(req.params, req.body)
            await beverage.update({
                name, 
                price,
                description, 
                imageUrl,
                stock,
                MerchantFoodId: merchantId
            })
            res.redirect(`/merchant/${merchantId}`)
        } catch (error) {
            const{beverageId, merchantId} = req.params
            if(error.name === "SequelizeValidationError"){
                let errors = error.errors.map(el => el.message)
                res.redirect(`/merchant/${merchantId}/edit/${beverageId}?errors=${errors}`)
            }else{
                res.send(error)
            } 
        }
    }
     static async create(req, res) {
    const t = await Order.sequelize.transaction();
    try {
        const{merchantId} = req.params
        const { customerId, ...body } = req.body;
        // const UserProfileId = req.session.User.id;
        console.log(req.session.User);
        
        
      let merchant = await MerchantFood.findByPk(merchantId)

      const items = [];
      for (let key in body) {
        if (key.startsWith("qty_")) {
          const foodId = key.split("_")[1];
          const qty = Number(body[key]);
          if (qty > 0) {
            items.push({ foodId, qty });
          }
        }
      }

      if (items.length === 0) {
        return res.status(400).json({ message: "Tidak ada item dengan qty > 0" });
      }

      let totalPrice = 0;
      const orderItems = [];

      for (let it of items) {
        const beverage = await Beverage.findByPk(it.foodId, { transaction: t });
        if (!beverage) {
          throw new Error(`Makanan dengan id ${it.foodId} tidak ditemukan`);
        }


        if (beverage.stock <= 0) {
          throw new Error(`${beverage.name} sudah habis`);
        }
        if (it.qty > beverage.stock) {
          throw new Error(`Qty untuk ${beverage.name} melebihi stok`);
        }

        const subTotal = beverage.price * it.qty;
        totalPrice += subTotal;

        orderItems.push({
          foodId: beverage.id,
          qty: it.qty,
          price: beverage.price
        });

        await beverage.update(
          { stock: beverage.stock - it.qty },
          { transaction: t }
        );
      }
      console.log(req.body, req.params)

      const order = await Order.create(
        {
        //   UserProfileId,
          price: totalPrice,
          address: merchant.address,
          MerchantFoodId: merchantId
        }
      );

      await t.commit();
      res.status(201).json({ message: "Order berhasil dibuat", order });
    } catch (err) {
        console.log(err)
        res.send(err)
      await t.rollback();
      res.status(400).json({ message: err.message });
    }
  }
    static async getRegister(req, res) {
        try {
            res.render('register')
        } catch (error) {
            res.send(error)
        }
    }
    static async postRegister(req, res) {
        try {
           const {name,email, password, role} = req.body;
        //    console.log(req.body)
           const newUser = await User.create({email, password, role });
        //    console.log("New User:", User.toJSON());
            await UserProfile.create({name, UserId: newUser.id});
            req.session.User = {
            id: newUser.id,
            email: newUser.email,
            role: newUser.role
            };
            // console.log(req.session.User);
             await Controller.sendEmail(
            email,
            "Selamat Datang di Foodies!",
            `Halo ${name}, akun kamu berhasil dibuat dengan role ${role}.`
            );

            req.session.verifyLink = `http://localhost:3000/verify/${newUser.id}`;
            res.redirect('/');
        } catch (error) {
        if (error.name === "SequelizeValidationError") {
            errorMessage = error.errors.map(el => el.message)
        }
        res.render('register', { error: errorMessage });
        }
    }
    static async getLogin(req, res) {
        try {
            res.render('login')
        } catch (error) {
            res.send(error)
        }
    }
   static async postLogin(req, res) {
        try {
            const { email, password } = req.body;
            const user = await User.findOne({ where: { email } });
            if (!user) {
                return res.render('login', { error: 'Email atau password salah.' });
            }
            const isValidPassword = await bcrypt.compare(password, user.password);
            if (!isValidPassword) {
                return res.render('login', { error: 'Email atau password salah.' });
            }
            console.log("Role user:", user.roleDisplay);
            req.session.User = {
                id: user.id,
                email: user.email,
                role: user.role
            };
            res.redirect('/');

        } catch (error) {
            console.error("Terjadi error saat login:", error);
            res.send(error);
        }
    }
    static async logout(req, res) {
    try {
        req.session.destroy(err => {
            if (err) {
                console.log(err);
                return res.send("Gagal logout");
            }
            res.redirect('/login');
        });
    } catch (error) {
        res.send(error);
    }
    }
    static async sendEmail(to, subject, text) {
  try {
    // Generate akun test dari Ethereal
    let testAccount = await nodemailer.createTestAccount();

    // Transporter pakai SMTP Ethereal
    let transporter = nodemailer.createTransport({
      host: "smtp.ethereal.email",
      port: 587,
      secure: false,
      auth: {
        user: testAccount.user,
        pass: testAccount.pass,
      },
    });

    let info = await transporter.sendMail({
      from: '"Foodies App 🍲" <no-reply@foodies.com>',
      to,
      subject,
      text,
    });

    console.log("Preview URL: %s", nodemailer.getTestMessageUrl(info));
  } catch (error) {
    console.log("Email gagal dikirim:", error);
  }
}
}
module.exports = Controller