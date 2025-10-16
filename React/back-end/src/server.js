import express from 'express';
import admin from 'firebase-admin';
import fs from 'fs';

const credentials = JSON.parse(
  fs.readFileSync('./credentials.json')
);

admin.initializeApp({
  credential: admin.credential.cert(credentials)
});


const app = express();

app.get('/hello', (req, res)  => {
  res.send('Hello, World!');
});

app.listen(3000, () => {
    console.log('Server is listening on port 3000');
});