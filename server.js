import express from 'express'
import mongoose, { mongo, Mongoose } from 'mongoose';
import bodyParser from 'body-parser'
import { time } from 'framer-motion';
const app = express();

mongoose.connect('mongodb://localhost:27017/Doctor_Assistant', {
    // useNewUrlParser: true,
    // useUnifiedTopology: true
})
    .then(() => console.log('Connected to MongoDB'))
    .catch(err => console.log('MongoDB connection error:', err))

const UserSchema = new mongoose.Schema({
    name: String,
    email: String
})

const User = mongoose.model('User', UserSchema);


app.use(bodyParser.json())

// Schema's 
// 1. Patient Schema 
const patientSchema = new mongoose.Schema({
    name: { type: String, required: true },
    email: { type: String, required: true, match: /.+\@.+\..+/ },
    mobile: { type: String, required: true },
    address: { type: String },
    gender: { type: String, enum: ['Male', 'Female', 'Other'] },
    age: { type: Number, min: 0 }
}, { timestamps: true }) //adds createdAt and updatedAt automatically

// 2. Enquiry Schema
const enquirySchema = new mongoose.Schema({
    patient: { type: mongoose.Schema.Types.ObjectId, ref: 'Patient', required: true },
    appointment_date: { type: Date, required: true },
    status: { type: String, enum: ['Pending', 'Confirmed', 'Cancelled'], default: 'Pending' }
})


const Enquiry = mongoose.model('Enquiry', enquirySchema)

// Sample POST Route for Enquiry
app.post('/enquires', async (req, res) => {
    try {
        const enquiry = new Enquiry(req.body);
        await enquiry.save();
        res.status(201).json(enquiry);
    } catch (err) {
        res.status(400).json({ error: err.message })
    }
});


//Post route to create a user 
app.post('/users', async (req, res) => {
    try {
        const { name, email } = req.body;
        const newUser = new User({ name, email })
        const savedUser = await newUser.save();
        res.status(201).json(savedUser)
    }
    catch (err) {
        res.status(500).json({ error: 'Failed to create user' })
    }
})

app.get('/users', async (req, res) => {
    try {
        const users = await User.find();
        res.json(users)
    } catch (err) {
        res.status(500).json({ error: 'Failed to fetch users' })
    }
})

//Basic Error Handling 
app.use((err, req, res, next) => {
    console.error('Error', err)
    res.status(500).json({ error: 'Something went wrong' })
})


// app.use(express.json())

// app.get('/', (req, res) => {
//     res.send('Hello, World!')
// })

// app.post('/greet', (req, res) => {
//     const { name } = req.body;
//     res.send(`Namaste, ${name}! `);
// })

const port = 3000;
app.listen(port, () => {
    console.log(`Server is running at http://localhost:${port}`)
})