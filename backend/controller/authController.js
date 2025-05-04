const validator = require('validator');
const formidable = require('formidable');
const registerModel = require('../models/authModel');
const path = require('path');
const bcrypt = require('bcrypt');
const dotenv = require('dotenv'); // Add this import

// const { options } = require('../routes/authRoute');
const fs = require('fs');
const jwt = require('jsonwebtoken');
dotenv.config({
  path: path.join(__dirname, '../config/.env'),
});
console.log('Token expiration setting:', process.env.TOKEN_EXP);

module.exports.userRegister = (req, res) => {
  const form = formidable();
  form.parse(req, async (err, fields, files) => {
    const { userName, email, password, confirmPassword } = fields;

    const { image } = files;

    const error = [];

    if (!userName) {
      error.push('Please provide your user name');
    }

    if (!email) {
      error.push('Please provide your email');
    }

    if (email && !validator.isEmail(email)) {
      error.push('Please, you must match your valid email address.');
    }

    if (!password) {
      error.push('Please provide your password');
    }
    if (password && confirmPassword && password !== confirmPassword) {
      error.push('Your password and confirm password not match');
    }

    if (password.length < 8) {
      error.push('Please provide  password must be 8 character ');
    }

    if (Object.keys(files).length === 0) {
      error.push('Please provide your image');
    }
    console.log(fields);
    console.log(files);
    if (error.length > 0) {
      res.status(404).json({
        error: {
          errorMessage: error,
        },
      });
    } else {
      const getImageName = files.image.originalFilename;
      const randomNumber = Math.floor(Math.random() * 999999);
      const newImageName = randomNumber + getImageName;
      console.log(process.env.DIR_PATH);
      const newPath = path.join(
        process.env.DIR_PATH,
        process.env.NEW_PATH,
        newImageName
      );

      console.log('newpath string :' + newPath);
      files.image.originalFilename = newImageName;
      try {
        const checkUser = await registerModel.findOne({
          email: email,
        });
        console.log('current exiting user' + checkUser);
        if (checkUser) {
          res.status(400).json({
            error: {
              errorMessage: ['Your email already exited'],
            },
          });
        } else {
          console.log(newPath);
          fs.copyFile(files.image.filepath, newPath, async (error) => {
            console.log('error fs.copyfile function ' + error);
            if (!error) {
              // console.log("create begin user " +result)
              const userCreate = new registerModel({
                username: userName,
                email: email,
                password: await bcrypt.hash(password, 10),
                image: files.image.originalFilename,
                isActive: false,
              });

              const result = await userCreate.save();
              console.log('created user' + result);
              console.log('registration Complete successfully');
              res.status(201).json({
                success: true,
                message: 'Registration successful',
              });
            }
          });
        }
      } catch (error) {
        console.log(error);
        res.status(500).json({
          error: {
            errorMessage: ['Internal Server Error'],
          },
        });
      }
    }
  });
};
module.exports.userLogin = async (req, res) => {
  const error = [];
  const { email, password } = req.body;
  if (!email) {
    error.push('Please provide your Email');
  }

  if (!password) {
    error.push('Please provide your Password');
  }

  if (email && !validator.isEmail(email)) {
    error.push('Please provide your valid email');
  }
  if (error.length > 0) {
    console.log(error);
    res.status(400).json({
      error: {
        errorMessage: error,
      },
    });
  } else {
    try {
      const checkUser = await registerModel.findOne({
        email: email,
      });

      if (checkUser) {
        // Check if user account is active
        if (!checkUser.isActive) {
          return res.status(403).json({
            error: {
              errorMessage: 'This account has been deactivated',
            },
          });
        }

        const matchPassword = bcrypt.compare(password, checkUser.password);
        if (await matchPassword) {
          const token = jwt.sign(
            {
              id: checkUser._id,
              email: checkUser.email,
              userName: checkUser.username,
              image: checkUser.image,
              registerTime: checkUser.createdAt,
            },
            process.env.SECRET,
            {
              expiresIn: process.env.TOKEN_EXP,
            }
          );
          console.log(token);
          await checkUser.updateOne({ tokenSession: token });
          res.status(201).json({
            token: token,
            success: true,
            message: 'Your login successful',
          });
          console.log('login success');
        } else {
          console.log(error);

          res.status(400).json({
            error: {
              errorMessage: 'Your Password not Valid',
            },
          });
        }
      } else {
        console.log(error);

        res.status(400).json({
          error: {
            errorMessage: 'Your Email Not Found',
          },
        });
      }
    } catch (error) {
      console.log(error);
      res.status(500).json({
        error: {
          errorMessage: 'Internal Server Error',
        },
      });
    }
  }
};

// Edit user information
module.exports.userEdit = async (req, res) => {
  const form = formidable();
  form.parse(req, async (err, fields, files) => {
    const { userId, userName, email, password } = fields;
    let updateData = {};
    const error = [];

    if (!userId) {
      error.push('User ID is required');
    }
    if (userName) {
      updateData.username = userName;
    }
    if (email) {
      if (!validator.isEmail(email)) {
        error.push('Please provide a valid email');
      } else {
        updateData.email = email;
      }
    }
    if (password) {
      if (password.length < 8) {
        error.push('Password must be at least 8 characters');
      } else {
        updateData.password = await bcrypt.hash(password, 10);
      }
    }
    if (files && files.image) {
      const getImageName = files.image.originalFilename;
      const randomNumber = Math.floor(Math.random() * 999999);
      const newImageName = randomNumber + getImageName;
      const newPath = path.join(
        process.env.DIR_PATH,
        process.env.NEW_PATH,
        newImageName
      );
      files.image.originalFilename = newImageName;
      try {
        fs.copyFileSync(files.image.filepath, newPath);
        updateData.image = newImageName;
      } catch (err) {
        error.push('Image upload failed');
      }
    }
    if (error.length > 0) {
      return res.status(400).json({
        error: { errorMessage: error },
      });
    }
    try {
      const updatedUser = await registerModel.findByIdAndUpdate(
        userId,
        updateData,
        { new: true }
      );
      if (!updatedUser) {
        return res.status(404).json({
          error: { errorMessage: ['User not found'] },
        });
      }
      res.status(200).json({
        success: true,
        message: 'User updated successfully',
        user: updatedUser,
      });
    } catch (err) {
      res.status(500).json({
        error: { errorMessage: ['Internal Server Error'] },
      });
    }
  });
};

// Sign off (deactivate) a user account
module.exports.signOffUser = async (req, res) => {
  try {
    const userId = req.params.id;

    // Find the user and set isActive to false
    const updatedUser = await registerModel.findByIdAndUpdate(
      userId,
      { isActive: false },
      { new: true }
    );

    if (!updatedUser) {
      return res.status(404).json({
        error: { errorMessage: ['User not found'] },
      });
    }

    // Clear the user's token session for forced logout
    await updatedUser.updateOne({ tokenSession: '' });

    res.status(200).json({
      success: true,
      message: 'Account deactivated successfully',
    });
  } catch (error) {
    console.log(error);
    res.status(500).json({
      error: { errorMessage: ['Internal Server Error'] },
    });
  }
};
