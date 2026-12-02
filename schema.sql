CREATE DATABASE IF NOT EXISTS parcel_tracking_db CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;
USE parcel_tracking_db;

-- 1. ตารางสาขา (BRANCH)
CREATE TABLE BRANCH (
    Branch_ID VARCHAR(10) PRIMARY KEY,
    Branch_Name VARCHAR(100) NOT NULL,
    Province VARCHAR(50) NOT NULL,
    Address TEXT NOT NULL,
    Phone VARCHAR(20) NOT NULL
);

-- 2. ตารางลูกค้า (CUSTOMER)
CREATE TABLE CUSTOMER (
    Customer_ID VARCHAR(10) PRIMARY KEY,
    Name VARCHAR(100) NOT NULL,
    Phone VARCHAR(20) NOT NULL,
    Email VARCHAR(100) UNIQUE
);

-- 3. ตารางพนักงาน (EMPLOYEE)
CREATE TABLE EMPLOYEE (
    Employee_ID VARCHAR(10) PRIMARY KEY,
    Branch_ID VARCHAR(10) NOT NULL,
    Name VARCHAR(100) NOT NULL,
    Position VARCHAR(50) NOT NULL,
    Phone VARCHAR(20) NOT NULL,
    FOREIGN KEY (Branch_ID) REFERENCES BRANCH(Branch_ID)
);

-- 4. ตารางพนักงานขับรถ (DRIVER)
CREATE TABLE DRIVER (
    Driver_ID VARCHAR(10) PRIMARY KEY,
    Name VARCHAR(100) NOT NULL,
    Phone VARCHAR(20) NOT NULL,
    License_Number VARCHAR(30) UNIQUE NOT NULL,
    Driver_Status ENUM('Available', 'On Duty', 'Off Duty') DEFAULT 'Available'
);

-- 5. ตารางรถขนส่ง (VEHICLE)
CREATE TABLE VEHICLE (
    Vehicle_ID VARCHAR(10) PRIMARY KEY,
    License_Plate VARCHAR(20) UNIQUE NOT NULL,
    Vehicle_Type VARCHAR(50) NOT NULL,
    Brand VARCHAR(50) NOT NULL,
    Capacity DECIMAL(10,2) NOT NULL,
    Vehicle_Status ENUM('Available', 'In Use', 'Maintenance') DEFAULT 'Available'
);

-- 6. ตารางผู้ใช้งานระบบ (USER)
CREATE TABLE USER (
    User_ID VARCHAR(10) PRIMARY KEY,
    Username VARCHAR(50) UNIQUE NOT NULL,
    Password_Hash VARCHAR(255) NOT NULL,
    Role ENUM('ADMIN', 'MANAGER', 'STAFF', 'DRIVER', 'CUSTOMER') NOT NULL,
    Ref_ID VARCHAR(10) NULL -- อ้างอิง Employee_ID, Driver_ID หรือ Customer_ID
);

-- 7. ตารางพัสดุ (PARCEL)
CREATE TABLE PARCEL (
    Tracking_Number VARCHAR(20) PRIMARY KEY,
    Customer_ID VARCHAR(10) NOT NULL,
    Origin_Branch_ID VARCHAR(10) NOT NULL,
    Destination_Branch_ID VARCHAR(10) NOT NULL,
    Receiver_Name VARCHAR(100) NOT NULL,
    Receiver_Phone VARCHAR(20) NOT NULL,
    Receiver_Address TEXT NOT NULL,
    Weight DECIMAL(6,2) NOT NULL,
    Shipping_Cost DECIMAL(10,2) NOT NULL,
    Current_Status ENUM('Parcel Received','Sorting','In Transit','Arrived at Branch','Out for Delivery','Delivered','Delivery Failed','Returned') DEFAULT 'Parcel Received',
    Created_At DATETIME DEFAULT CURRENT_TIMESTAMP,
    FOREIGN KEY (Customer_ID) REFERENCES CUSTOMER(Customer_ID),
    FOREIGN KEY (Origin_Branch_ID) REFERENCES BRANCH(Branch_ID),
    FOREIGN KEY (Destination_Branch_ID) REFERENCES BRANCH(Branch_ID)
);

-- 8. ตารางประวัติการติดตาม (TRACKING_EVENT - Weak Entity)
CREATE TABLE TRACKING_EVENT (
    Tracking_Number VARCHAR(20) NOT NULL,
    Event_No INT NOT NULL,
    Status VARCHAR(50) NOT NULL,
    Location VARCHAR(100) NOT NULL,
    Note TEXT,
    Event_Time DATETIME DEFAULT CURRENT_TIMESTAMP,
    PRIMARY KEY (Tracking_Number, Event_No),
    FOREIGN KEY (Tracking_Number) REFERENCES PARCEL(Tracking_Number) ON DELETE CASCADE
);

-- 9. ตารางเที่ยวจัดส่ง (DELIVERY_ROUTE)
CREATE TABLE DELIVERY_ROUTE (
    Route_ID VARCHAR(15) PRIMARY KEY,
    Driver_ID VARCHAR(10) NOT NULL,
    Vehicle_ID VARCHAR(10) NOT NULL,
    Branch_ID VARCHAR(10) NOT NULL,
    Route_Date DATE NOT NULL,
    Route_Status ENUM('Scheduled', 'In Progress', 'Completed') DEFAULT 'Scheduled',
    FOREIGN KEY (Driver_ID) REFERENCES DRIVER(Driver_ID),
    FOREIGN KEY (Vehicle_ID) REFERENCES VEHICLE(Vehicle_ID),
    FOREIGN KEY (Branch_ID) REFERENCES BRANCH(Branch_ID)
);

-- 10. ตารางเชื่อมเที่ยวจัดส่งกับพัสดุ (ROUTE_PARCEL - Associative Entity)
CREATE TABLE ROUTE_PARCEL (
    Route_ID VARCHAR(15) NOT NULL,
    Tracking_Number VARCHAR(20) NOT NULL,
    Delivery_Order INT DEFAULT 1,
    Delivery_Note VARCHAR(255),
    PRIMARY KEY (Route_ID, Tracking_Number),
    FOREIGN KEY (Route_ID) REFERENCES DELIVERY_ROUTE(Route_ID) ON DELETE CASCADE,
    FOREIGN KEY (Tracking_Number) REFERENCES PARCEL(Tracking_Number)
);