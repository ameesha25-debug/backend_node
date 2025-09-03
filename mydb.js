import e from 'express';
import mysql from 'mysql2/promise';
const dbConfig = {
  host     : 'localhost',
  user     : 'root',
  password : 'mysql',
  database : 'mydb',
  port: 3306
}
 
const pool = mysql.createPool(dbConfig);
 
 
export async function TestConnection(){
    try {
        const connection = await pool.getConnection();
        console.log('MySQL connected!');
    } catch (err) {
    console.error('MySQL connection error:', err.message);
  }
}
 
export default pool;