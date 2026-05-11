const express = require('express');
// const mysql = require('mysql2');
const sqlite3 = require('sqlite3').verbose(); 

const app = express();

app.listen(3000, () => {
    console.log("Servidor SQLite no ar");
});

//criar uma conexão 
// const connection = mysql.createConnection({
//     host: 'localhost',
//     user: 'user_bd_tasks',
//     password: 'QL0P4TDcQGB2R97Djet7vXYHggatTZE4',
//     database: 'nodejs_tasks'
// });

//NOVO - CONEXÃO COM SQLITE
const connection = new sqlite3.Database('./database.db', (error) => {
    if(error){
        console.error('Erro na conexão ao SQLite: ' + error.message);
        return        
    }
    console.log('Conexão com SQLite (arquivo local) com sucesso!');
});

//PREPARAÇÃO DO AMBIENTE
connection.serialize(() => {
    connection.run('CREATE TABLE IF NOT EXISTS tasks (id INTEGER PRIMARY KEY AUTOINCREMENT, task TEXT, status TEXT)');

});
// connection.connect(error =>{
//     if(error){
//         console.log('Erro na conexão com o MySQL: '+error.message)
//         return
//     }
//     console.log('Conexão bem sucedida!')
// })

app.get('/', (req, res) =>{
    // connection.query('SELECT * tasks', (err, results, fields) => {
    //     if (err){
    //         console.log(err.message);
    //         res.send('Erro ao obter a lista de tarefas');
    //     }
    //     else{
    //         res.send(results);
    //     }
    // });
    //NOVO (sqlite) - Método query vira all, e o resultado vira rows
    connection.all('SELECT * FROM tasks', (err, rows) => {
        if (err){
            console.log(err.message);
            res.send('Erro ao obter a lista de tarefas');
        }
        else{
            res.send(rows);
        }
    });
});


//ROTA PARA INSERIR POUCAS TAREFAS
app.get('/insere-poucos', (req, res) => {

    const query = 'INSERT INTO tasks (task, status) VALUES (?, ?)';

    connection.run(query, ['Estudar Node.js', 'pendente']);
    connection.run(query, ['Fazer atividade SQL', 'em andamento']);
    connection.run(query, ['Treinar CSS', 'concluído']);
    connection.run(query, ['Assistir aula de Express', 'pendente']);
    
    connection.run(query, ['Revisar JavaScript', 'em andamento'], (err) => {
        if (err) {
            res.send('Erro ao inserir dados');
        } else {
            res.send('<h1>5 tarefas inseridas com sucesso!</h1>');
        }
    });
});


//ROTA PARA POPULAR MUITAS TAREFAS
app.get('/popula-muitos', (req, res) => {

    const query = 'INSERT INTO tasks (task, status) VALUES (?, ?)';

    const status = ['pendente', 'em andamento', 'concluído'];

    for(let i = 1; i <= 100; i++){

        const tarefa = `Tarefa automática ${i}`;

        const statusAleatorio = status[Math.floor(Math.random() * status.length)];

        connection.run(query, [tarefa, statusAleatorio]);
    }

    res.send('<h1>100 tarefas inseridas automaticamente!</h1>');
});
