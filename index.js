 const express = require("express");
const mongoose = require("mongoose");
const dotenv = require("dotenv");
const cors = require("cors");

dotenv.config();

const app = express();

app.use(express.json());
app.use(cors());

/* ===============================
   MongoDB Connection
================================ */

mongoose.connect(process.env.MONGO_URI)
.then(() => console.log("MongoDB Connected"))
.catch(err => console.log(err));


/* ===============================
   Employee Schema
================================ */

const employeeSchema = new mongoose.Schema({

    fullName: {
        type: String,
        required: true,
        trim: true
    },

    email: {
        type: String,
        required: true,
        unique: true
    },

    phoneNumber: {
        type: String,
        required: true
    },

    department: {
        type: String,
        required: true
    },

    designation: {
        type: String,
        required: true
    },

    salary: {
        type: Number,
        required: true,
        min: 0
    },

    dateOfJoining: {
        type: Date,
        required: true
    },

    employmentType: {
        type: String,
        enum: ["Full-time", "Part-time", "Contract"],
        required: true
    },

    status: {
        type: String,
        enum: ["Active", "Inactive"],
        default: "Active"
    }

}, { timestamps: true });

const Employee = mongoose.model("Employee", employeeSchema);


/* ===============================
   CREATE Employee
================================ */

app.post("/employees", async (req, res) => {

    try {

        const employee = new Employee(req.body);

        const savedEmployee = await employee.save();

        res.status(201).json({
            message: "Employee created",
            data: savedEmployee
        });

    } catch (error) {

        res.status(400).json({
            message: error.message
        });

    }

});


/* ===============================
   GET All Employees
================================ */

app.get("/employees", async (req, res) => {

    try {

        const employees = await Employee.find();

        res.status(200).json(employees);

    } catch (error) {

        res.status(500).json({
            message: error.message
        });

    }

});


/* ===============================
   GET Employee by ID
================================ */

app.get("/employees/:id", async (req, res) => {

    try {

        const employee = await Employee.findById(req.params.id);

        if (!employee) {
            return res.status(404).json({
                message: "Employee not found"
            });
        }

        res.status(200).json(employee);

    } catch (error) {

        res.status(500).json({
            message: error.message
        });

    }

});


/* ===============================
   UPDATE Employee
================================ */

app.put("/employees/:id", async (req, res) => {

    try {

        const updatedEmployee = await Employee.findByIdAndUpdate(
            req.params.id,
            req.body,
            { new: true }
        );

        if (!updatedEmployee) {
            return res.status(404).json({
                message: "Employee not found"
            });
        }

        res.status(200).json({
            message: "Employee updated",
            data: updatedEmployee
        });

    } catch (error) {

        res.status(400).json({
            message: error.message
        });

    }

});


/* ===============================
   DELETE Employee
================================ */

app.delete("/employees/:id", async (req, res) => {

    try {

        const deletedEmployee = await Employee.findByIdAndDelete(req.params.id);

        if (!deletedEmployee) {
            return res.status(404).json({
                message: "Employee not found"
            });
        }

        res.status(200).json({
            message: "Employee deleted successfully"
        });

    } catch (error) {

        res.status(500).json({
            message: error.message
        });

    }

});


/* ===============================
   SEARCH Employee
================================ */

app.get("/employees/search", async (req, res) => {

    try {

        const { name, department } = req.query;

        let query = {};

        if (name) {
            query.fullName = { $regex: name, $options: "i" };
        }

        if (department) {
            query.department = { $regex: department, $options: "i" };
        }

        const employees = await Employee.find(query);

        res.status(200).json(employees);

    } catch (error) {

        res.status(500).json({
            message: error.message
        });

    }

});


/* ===============================
   Global Error Handling Middleware
================================ */

app.use((err, req, res, next) => {

    console.error(err.stack);

    res.status(500).json({
        message: "Something went wrong"
    });

});


/* ===============================
   Start Server
================================ */

const PORT = process.env.PORT || 5000;

app.listen(PORT, () => {
    console.log(`Server running on port ${PORT}`);
});