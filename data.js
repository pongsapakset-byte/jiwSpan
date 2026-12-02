const INITIAL_DATA = {
    branches: [
        { Branch_ID: 'BR01', Branch_Name: 'สาขาใหญ่ จตุจักร (กรุงเทพฯ)', Province: 'กรุงเทพมหานคร', Address: '99/1 ถ.พหลโยธิน แขวงจตุจักร เขตจตุจักร กทม. 10900', Phone: '02-111-1001' },
        { Branch_ID: 'BR02', Branch_Name: 'สาขาเชียงใหม่ (ช้างเผือก)', Province: 'เชียงใหม่', Address: '120 ถ.ช้างเผือก ต.ช้างเผือก อ.เมือง เชียงใหม่ 50300', Phone: '053-222-2002' },
        { Branch_ID: 'BR03', Branch_Name: 'สาขาขอนแก่น (มิตรภาพ)', Province: 'ขอนแก่น', Address: '456 ถ.มิตรภาพ ต.ในเมือง อ.เมือง ขอนแก่น 40000', Phone: '043-333-3003' }
    ],
    customers: [
        { Customer_ID: 'CUS001', Name: 'สมชาย วัฒนากูล', Phone: '081-100-0001', Email: 'somchai@example.com' },
        { Customer_ID: 'CUS002', Name: 'วิภาดา รัตนโชติ', Phone: '081-100-0002', Email: 'wipada@example.com' },
        { Customer_ID: 'CUS003', Name: 'กิตติพงษ์ เจริญสุข', Phone: '081-100-0003', Email: 'kittipong@example.com' },
        { Customer_ID: 'CUS004', Name: 'นภาวรรณ ศรีสุวรรณ', Phone: '081-100-0004', Email: 'napawan@example.com' },
        { Customer_ID: 'CUS005', Name: 'ธนากร มั่นคง', Phone: '081-100-0005', Email: 'thanakorn@example.com' },
        { Customer_ID: 'CUS006', Name: 'ชลธิชา ใจดี', Phone: '081-100-0006', Email: 'chonticha@example.com' },
        { Customer_ID: 'CUS007', Name: 'ปิยะพงษ์ แสงทอง', Phone: '081-100-0007', Email: 'piyapong@example.com' },
        { Customer_ID: 'CUS008', Name: 'สุภาพร ดวงแก้ว', Phone: '081-100-0008', Email: 'supaporn@example.com' },
        { Customer_ID: 'CUS009', Name: 'ณัฐวุฒิ พงศ์ไพบูลย์', Phone: '081-100-0009', Email: 'nattawut@example.com' },
        { Customer_ID: 'CUS010', Name: 'กมลชนก ทองแท้', Phone: '081-100-0010', Email: 'kamonchanok@example.com' }
    ],
    employees: [
        { Employee_ID: 'EMP001', Branch_ID: 'BR01', Name: 'อนันต์ ผู้ดูแลระบบ', Position: 'System Admin', Phone: '089-000-0001' },
        { Employee_ID: 'EMP002', Branch_ID: 'BR01', Name: 'ปริญญา บริหารงาน', Position: 'Branch Manager', Phone: '089-000-0002' },
        { Employee_ID: 'EMP003', Branch_ID: 'BR01', Name: 'สุดา รับพัสดุ', Position: 'Sorting Staff', Phone: '089-000-0003' },
        { Employee_ID: 'EMP004', Branch_ID: 'BR02', Name: 'วรพล คัดแยกไว', Position: 'Sorting Staff', Phone: '089-000-0004' },
        { Employee_ID: 'EMP005', Branch_ID: 'BR03', Name: 'จารุวรรณ คุมสาขา', Position: 'Branch Manager', Phone: '089-000-0005' }
    ],
    drivers: [
        { Driver_ID: 'DRV001', Name: 'วิชัย ขับปลอดภัย', Phone: '082-200-0001', License_Number: 'ท.2-11001', Driver_Status: 'On Duty' },
        { Driver_ID: 'DRV002', Name: 'สมศักดิ์ ส่งไว', Phone: '082-200-0002', License_Number: 'ท.2-11002', Driver_Status: 'Available' },
        { Driver_ID: 'DRV003', Name: 'เอกชัย ชำนาญทาง', Phone: '082-200-0003', License_Number: 'ท.2-11003', Driver_Status: 'On Duty' },
        { Driver_ID: 'DRV004', Name: 'มานะ ตรงเวลา', Phone: '082-200-0004', License_Number: 'ท.2-11004', Driver_Status: 'Available' },
        { Driver_ID: 'DRV005', Name: 'ประเสริฐ เดินทางไกล', Phone: '082-200-0005', License_Number: 'ท.3-11005', Driver_Status: 'Off Duty' }
    ],
    vehicles: [
        { Vehicle_ID: 'VEH001', License_Plate: '1ฒก-1001 กทม', Vehicle_Type: 'รถกระบะตู้ทึบ', Brand: 'Toyota Hilux Revo', Capacity: 1000, Vehicle_Status: 'In Use' },
        { Vehicle_ID: 'VEH002', License_Plate: '2ฒข-2002 กทม', Vehicle_Type: 'รถกระบะตู้ทึบ', Brand: 'Isuzu D-Max', Capacity: 1000, Vehicle_Status: 'Available' },
        { Vehicle_ID: 'VEH003', License_Plate: '70-3003 ชม', Vehicle_Type: 'รถบรรทุก 6 ล้อ', Brand: 'Hino 300', Capacity: 4500, Vehicle_Status: 'In Use' },
        { Vehicle_ID: 'VEH004', License_Plate: '70-4004 ขก', Vehicle_Type: 'รถตู้ขนส่ง', Brand: 'Toyota Commuter', Capacity: 1200, Vehicle_Status: 'Available' },
        { Vehicle_ID: 'VEH005', License_Plate: '3ฒค-5005 กทม', Vehicle_Type: 'รถกระบะตู้ทึบ', Brand: 'Mitsubishi Triton', Capacity: 1000, Vehicle_Status: 'Maintenance' }
    ],
    users: [
        { User_ID: 'USR001', Username: 'admin', Password_Hash: '1234', Role: 'ADMIN', Ref_ID: 'EMP001', Full_Name: 'อนันต์ (ผู้ดูแลระบบ)' },
        { User_ID: 'USR002', Username: 'manager', Password_Hash: '1234', Role: 'MANAGER', Ref_ID: 'EMP002', Full_Name: 'ปริญญา (ผู้จัดการสาขา)' },
        { User_ID: 'USR003', Username: 'staff', Password_Hash: '1234', Role: 'STAFF', Ref_ID: 'EMP003', Full_Name: 'สุดา (เจ้าหน้าที่คัดแยก)' },
        { User_ID: 'USR004', Username: 'driver', Password_Hash: '1234', Role: 'DRIVER', Ref_ID: 'DRV001', Full_Name: 'วิชัย (พนักงานขับรถ)' },
        { User_ID: 'USR005', Username: 'customer', Password_Hash: '1234', Role: 'CUSTOMER', Ref_ID: 'CUS001', Full_Name: 'สมชาย (ลูกค้าสมาชิก)' }
    ],
    parcels: [
        { Tracking_Number: 'TH20260001', Customer_ID: 'CUS001', Origin_Branch_ID: 'BR01', Destination_Branch_ID: 'BR02', Receiver_Name: 'นภาวรรณ ศรีสุวรรณ', Receiver_Phone: '081-100-0004', Receiver_Address: '88/5 ต.สุเทพ อ.เมือง เชียงใหม่', Weight: 2.5, Shipping_Cost: 65, Current_Status: 'Delivered', Created_At: '2026-11-28' },
        { Tracking_Number: 'TH20260002', Customer_ID: 'CUS001', Origin_Branch_ID: 'BR01', Destination_Branch_ID: 'BR03', Receiver_Name: 'ธนากร มั่นคง', Receiver_Phone: '081-100-0005', Receiver_Address: '12/9 ถ.หน้าเมือง อ.เมือง ขอนแก่น', Weight: 5.0, Shipping_Cost: 110, Current_Status: 'Out for Delivery', Created_At: '2026-12-01' },
        { Tracking_Number: 'TH20260003', Customer_ID: 'CUS002', Origin_Branch_ID: 'BR02', Destination_Branch_ID: 'BR01', Receiver_Name: 'สมชาย วัฒนากูล', Receiver_Phone: '081-100-0001', Receiver_Address: '55 ซ.ลาดพร้าว 15 จตุจักร กทม.', Weight: 1.2, Shipping_Cost: 45, Current_Status: 'In Transit', Created_At: '2026-12-01' },
        { Tracking_Number: 'TH20260004', Customer_ID: 'CUS003', Origin_Branch_ID: 'BR01', Destination_Branch_ID: 'BR02', Receiver_Name: 'ปิยะพงษ์ แสงทอง', Receiver_Phone: '081-100-0007', Receiver_Address: '201 ถ.นิมมานเหมินท์ เชียงใหม่', Weight: 3.0, Shipping_Cost: 75, Current_Status: 'Delivered', Created_At: '2026-11-29' },
        { Tracking_Number: 'TH20260005', Customer_ID: 'CUS004', Origin_Branch_ID: 'BR03', Destination_Branch_ID: 'BR01', Receiver_Name: 'ชลธิชา ใจดี', Receiver_Phone: '081-100-0006', Receiver_Address: '77 ถ.พหลโยธิน จตุจักร กทม.', Weight: 4.2, Shipping_Cost: 95, Current_Status: 'Delivery Failed', Created_At: '2026-11-30' },
        { Tracking_Number: 'TH20260006', Customer_ID: 'CUS005', Origin_Branch_ID: 'BR01', Destination_Branch_ID: 'BR01', Receiver_Name: 'กมลชนก ทองแท้', Receiver_Phone: '081-100-0010', Receiver_Address: '19/2 เขตบางซื่อ กทม.', Weight: 0.8, Shipping_Cost: 35, Current_Status: 'Delivered', Created_At: '2026-11-30' },
        { Tracking_Number: 'TH20260007', Customer_ID: 'CUS006', Origin_Branch_ID: 'BR02', Destination_Branch_ID: 'BR03', Receiver_Name: 'ณัฐวุฒิ พงศ์ไพบูลย์', Receiver_Phone: '081-100-0009', Receiver_Address: '333 ต.ศิลา อ.เมือง ขอนแก่น', Weight: 8.5, Shipping_Cost: 165, Current_Status: 'In Transit', Created_At: '2026-12-01' },
        { Tracking_Number: 'TH20260008', Customer_ID: 'CUS007', Origin_Branch_ID: 'BR01', Destination_Branch_ID: 'BR02', Receiver_Name: 'สุภาพร ดวงแก้ว', Receiver_Phone: '081-100-0008', Receiver_Address: '90 ต.แม่เหียะ อ.เมือง เชียงใหม่', Weight: 1.5, Shipping_Cost: 50, Current_Status: 'Sorting', Created_At: '2026-12-02' },
        { Tracking_Number: 'TH20260009', Customer_ID: 'CUS008', Origin_Branch_ID: 'BR03', Destination_Branch_ID: 'BR02', Receiver_Name: 'วิภาดา รัตนโชติ', Receiver_Phone: '081-100-0002', Receiver_Address: '14 ถ.ห้วยแก้ว เชียงใหม่', Weight: 2.0, Shipping_Cost: 55, Current_Status: 'Parcel Received', Created_At: '2026-12-02' },
        { Tracking_Number: 'TH20260010', Customer_ID: 'CUS009', Origin_Branch_ID: 'BR01', Destination_Branch_ID: 'BR03', Receiver_Name: 'กิตติพงษ์ เจริญสุข', Receiver_Phone: '081-100-0003', Receiver_Address: '88 ถ.กสิกรทุ่งสร้าง ขอนแก่น', Weight: 6.0, Shipping_Cost: 125, Current_Status: 'Arrived at Branch', Created_At: '2026-12-01' },
        { Tracking_Number: 'TH20260011', Customer_ID: 'CUS010', Origin_Branch_ID: 'BR02', Destination_Branch_ID: 'BR01', Receiver_Name: 'สมชาย วัฒนากูล', Receiver_Phone: '081-100-0001', Receiver_Address: '55 ซ.ลาดพร้าว 15 จตุจักร กทม.', Weight: 1.0, Shipping_Cost: 40, Current_Status: 'Delivered', Created_At: '2026-11-27' },
        { Tracking_Number: 'TH20260012', Customer_ID: 'CUS001', Origin_Branch_ID: 'BR01', Destination_Branch_ID: 'BR02', Receiver_Name: 'นภาวรรณ ศรีสุวรรณ', Receiver_Phone: '081-100-0004', Receiver_Address: '88/5 ต.สุเทพ เชียงใหม่', Weight: 3.5, Shipping_Cost: 85, Current_Status: 'Out for Delivery', Created_At: '2026-12-02' },
        { Tracking_Number: 'TH20260013', Customer_ID: 'CUS002', Origin_Branch_ID: 'BR01', Destination_Branch_ID: 'BR03', Receiver_Name: 'ธนากร มั่นคง', Receiver_Phone: '081-100-0005', Receiver_Address: '12/9 ถ.หน้าเมือง ขอนแก่น', Weight: 4.0, Shipping_Cost: 90, Current_Status: 'Delivered', Created_At: '2026-11-28' },
        { Tracking_Number: 'TH20260014', Customer_ID: 'CUS003', Origin_Branch_ID: 'BR03', Destination_Branch_ID: 'BR01', Receiver_Name: 'ชลธิชา ใจดี', Receiver_Phone: '081-100-0006', Receiver_Address: '77 ถ.พหลโยธิน จตุจักร กทม.', Weight: 2.2, Shipping_Cost: 60, Current_Status: 'In Transit', Created_At: '2026-12-01' },
        { Tracking_Number: 'TH20260015', Customer_ID: 'CUS004', Origin_Branch_ID: 'BR02', Destination_Branch_ID: 'BR02', Receiver_Name: 'ปิยะพงษ์ แสงทอง', Receiver_Phone: '081-100-0007', Receiver_Address: '201 ถ.นิมมานเหมินท์ เชียงใหม่', Weight: 1.8, Shipping_Cost: 50, Current_Status: 'Delivered', Created_At: '2026-11-29' },
        { Tracking_Number: 'TH20260016', Customer_ID: 'CUS005', Origin_Branch_ID: 'BR01', Destination_Branch_ID: 'BR01', Receiver_Name: 'กมลชนก ทองแท้', Receiver_Phone: '081-100-0010', Receiver_Address: '19/2 เขตบางซื่อ กทม.', Weight: 7.0, Shipping_Cost: 140, Current_Status: 'Parcel Received', Created_At: '2026-12-02' },
        { Tracking_Number: 'TH20260017', Customer_ID: 'CUS006', Origin_Branch_ID: 'BR01', Destination_Branch_ID: 'BR02', Receiver_Name: 'สุภาพร ดวงแก้ว', Receiver_Phone: '081-100-0008', Receiver_Address: '90 ต.แม่เหียะ เชียงใหม่', Weight: 2.8, Shipping_Cost: 70, Current_Status: 'Returned', Created_At: '2026-11-26' },
        { Tracking_Number: 'TH20260018', Customer_ID: 'CUS007', Origin_Branch_ID: 'BR02', Destination_Branch_ID: 'BR03', Receiver_Name: 'ณัฐวุฒิ พงศ์ไพบูลย์', Receiver_Phone: '081-100-0009', Receiver_Address: '333 ต.ศิลา ขอนแก่น', Weight: 3.3, Shipping_Cost: 80, Current_Status: 'Sorting', Created_At: '2026-12-02' },
        { Tracking_Number: 'TH20260019', Customer_ID: 'CUS008', Origin_Branch_ID: 'BR03', Destination_Branch_ID: 'BR01', Receiver_Name: 'สมชาย วัฒนากูล', Receiver_Phone: '081-100-0001', Receiver_Address: '55 ซ.ลาดพร้าว 15 กทม.', Weight: 5.5, Shipping_Cost: 115, Current_Status: 'Delivered', Created_At: '2026-11-29' },
        { Tracking_Number: 'TH20260020', Customer_ID: 'CUS009', Origin_Branch_ID: 'BR01', Destination_Branch_ID: 'BR02', Receiver_Name: 'วิภาดา รัตนโชติ', Receiver_Phone: '081-100-0002', Receiver_Address: '14 ถ.ห้วยแก้ว เชียงใหม่', Weight: 2.0, Shipping_Cost: 55, Current_Status: 'Out for Delivery', Created_At: '2026-12-02' }
    ],
    routes: [
        { Route_ID: 'RT-20261202-01', Driver_ID: 'DRV001', Vehicle_ID: 'VEH001', Branch_ID: 'BR01', Route_Date: '2026-12-02', Route_Status: 'In Progress', Parcels: ['TH20260002', 'TH20260012', 'TH20260020'] },
        { Route_ID: 'RT-20261202-02', Driver_ID: 'DRV003', Vehicle_ID: 'VEH003', Branch_ID: 'BR02', Route_Date: '2026-12-02', Route_Status: 'In Progress', Parcels: ['TH20260003', 'TH20260007'] },
        { Route_ID: 'RT-20261201-01', Driver_ID: 'DRV002', Vehicle_ID: 'VEH002', Branch_ID: 'BR01', Route_Date: '2026-12-01', Route_Status: 'Completed', Parcels: ['TH20260001', 'TH20260006'] },
        { Route_ID: 'RT-20261201-02', Driver_ID: 'DRV004', Vehicle_ID: 'VEH004', Branch_ID: 'BR03', Route_Date: '2026-12-01', Route_Status: 'Completed', Parcels: ['TH20260005', 'TH20260010'] },
        { Route_ID: 'RT-20261203-01', Driver_ID: 'DRV002', Vehicle_ID: 'VEH002', Branch_ID: 'BR01', Route_Date: '2026-12-03', Route_Status: 'Scheduled', Parcels: ['TH20260008', 'TH20260016'] }
    ],
    trackingEvents: [
        { Tracking_Number: 'TH20260001', Event_No: 1, Status: 'Parcel Received', Location: 'สาขาใหญ่ จตุจักร (กรุงเทพฯ)', Note: 'รับพัสดุเข้าระบบเรียบร้อย', Event_Time: '2026-11-28 09:15' },
        { Tracking_Number: 'TH20260001', Event_No: 2, Status: 'Sorting', Location: 'ศูนย์คัดแยกภาคกลาง', Note: 'คัดแยกเส้นทางสายเหนือ', Event_Time: '2026-11-28 14:30' },
        { Tracking_Number: 'TH20260001', Event_No: 3, Status: 'In Transit', Location: 'ระหว่างขนส่งไปเชียงใหม่', Note: 'รถขนส่งออกจากศูนย์คัดแยก', Event_Time: '2026-11-28 21:00' },
        { Tracking_Number: 'TH20260001', Event_No: 4, Status: 'Arrived at Branch', Location: 'สาขาเชียงใหม่ (ช้างเผือก)', Note: 'พัสดุถึงสาขาปลายทาง', Event_Time: '2026-11-29 07:45' },
        { Tracking_Number: 'TH20260001', Event_No: 5, Status: 'Out for Delivery', Location: 'อ.เมือง เชียงใหม่', Note: 'พนักงานนำจ่ายกำลังเดินทาง', Event_Time: '2026-11-29 10:10' },
        { Tracking_Number: 'TH20260001', Event_No: 6, Status: 'Delivered', Location: 'ปลายทาง ต.สุเทพ', Note: 'ผู้รับเซ็นรับพัสดุเรียบร้อย (คุณนภาวรรณ)', Event_Time: '2026-11-29 13:20' },
        { Tracking_Number: 'TH20260002', Event_No: 1, Status: 'Parcel Received', Location: 'สาขาใหญ่ จตุจักร (กรุงเทพฯ)', Note: 'รับพัสดุจากผู้ส่ง', Event_Time: '2026-12-01 10:00' },
        { Tracking_Number: 'TH20260002', Event_No: 2, Status: 'Out for Delivery', Location: 'สาขาขอนแก่น (มิตรภาพ)', Note: 'อยู่ระหว่างนำจ่ายโดยพนักงานขับรถ วิชัย', Event_Time: '2026-12-02 09:30' },
        { Tracking_Number: 'TH20260003', Event_No: 1, Status: 'Parcel Received', Location: 'สาขาเชียงใหม่ (ช้างเผือก)', Note: 'รับพัสดุเข้าระบบ', Event_Time: '2026-12-01 11:20' },
        { Tracking_Number: 'TH20260003', Event_No: 2, Status: 'In Transit', Location: 'ทางหลวงหมายเลข 1 (นครสวรรค์)', Note: 'กำลังมุ่งหน้าเข้ากรุงเทพฯ', Event_Time: '2026-12-02 04:15' },
        { Tracking_Number: 'TH20260005', Event_No: 1, Status: 'Parcel Received', Location: 'สาขาขอนแก่น (มิตรภาพ)', Note: 'รับพัสดุเข้าระบบ', Event_Time: '2026-11-30 13:00' },
        { Tracking_Number: 'TH20260005', Event_No: 2, Status: 'Out for Delivery', Location: 'เขตจตุจักร กรุงเทพฯ', Note: 'พนักงานออกนำจ่าย', Event_Time: '2026-12-01 14:00' },
        { Tracking_Number: 'TH20260005', Event_No: 3, Status: 'Delivery Failed', Location: 'เขตจตุจักร กรุงเทพฯ', Note: 'จัดส่งไม่สำเร็จ: ติดต่อผู้รับทางโทรศัพท์ไม่ได้ (เลื่อนส่งวันถัดไป)', Event_Time: '2026-12-01 16:45' }
    ]
};