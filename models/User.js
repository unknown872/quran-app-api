const mongoose = require("mongoose");
const bcrypt = require("bcrypt");

const userSchema = new mongoose.Schema(
  {
    name : {
        type: String,
        required: [true, "Le nom est obligatoire"],
        trim: true, // enlève les espaces autour
    },
    email: {
      type: String,
      required: [true, "L'email est obligatoire"],
      unique: true,
      lowercase: true, // "Jean@Mail.com" → "jean@mail.com"
      trim: true,      // enlève les espaces autour
    },
    password: {
      type: String,
      required: [true, "Le mot de passe est obligatoire"],
      minlength: [6, "Le mot de passe doit faire au moins 6 caractères"],
    },
    favorites: {
      type: [Number], // un tableau de numéros de sourate
      default: [],
    },
  },
  {
    timestamps: true, // ajoute automatiquement createdAt et updatedAt
  }
);

userSchema.pre("save", async function (next) {
  if (!this.isModified("password")) {
    return;
  }

  const salt = await bcrypt.genSalt(10);
  this.password = await bcrypt.hash(this.password, salt);
  //next();
});

userSchema.methods.comparePassword = function (candidatePassword) {
  return bcrypt.compare(candidatePassword, this.password);
};

const User = mongoose.model("User", userSchema);

module.exports = User;