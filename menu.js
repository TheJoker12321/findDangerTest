import readline from 'readline-sync'
import {
    getData,
    getCalls,
    logSearchByField,
    postMaxDanger
} from './serverFunc.js'

async function menu() {
    let flag = true
    let field ;
    let key;
    while (flag) {
        console.log(`_________________menu_________________
choose one option:
1. load data in PEOPLE.json file.
2. load data of calls in TRANSCRIPTIONS.json file.
3. search by name.
4. search by age.
5. find dangerous people.
0. Exit.
______________________________________________________`);

        let choose = Number(readline.question('Enter your choose number: '))
        
        switch (choose) {
            case 1:
                await getData()
                break;

            case 2:
                await getCalls()
                break

            case 3:
                key = readline.question('Enter a name: ')
                await logSearchByField('PEOPLE.json', 'name', key)
                break

            case 4:
                key = Number(readline.question('Enter a age: '))
                await logSearchByField('PEOPLE.json', 'age', key)
            
            case 5:
                await postMaxDanger()

            case 0:
                flag = false
        }
        
    }
    
}

export {menu}