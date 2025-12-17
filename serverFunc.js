import fs from 'fs'
import readline from 'readline-sync'

async function getData() {
    const res = await fetch('https://spiestestserver.onrender.com/people')
    const data = await res.json()
    fs.writeFile('PEOPLE.json', JSON.stringify(data), err => {
        if (err){    
            console.log(err);
        }
    })
}



async function getCalls() {
    const res = await fetch('https://spiestestserver.onrender.com/transcriptions')
    const data = await res.json()
    fs.writeFile('TRANSCRIPTIONS.json', JSON.stringify(data), err => {
        if (err) {
            console.log(err);
        }
    })
}




async function newReadFile(jsonFile, field, key) {
    return new Promise((res, rej) => {
        fs.readFile(jsonFile, 'utf8', (err, data) => {
        if (err){    
            console.log(err);
        } else {    
            const fieldObj = []
            data = JSON.parse(data)     
            let countName = 0
            for (const obj of data) {
                if (obj[field] === key) {
                    fieldObj.push(obj)
                    countName += 1
                }
            }
            if (countName === 0) {
                rej("person was not found")
            }
            res(fieldObj)
        }
        })
    })  
}



async function searchByField(jsonFile, field, key) {
    if (field !== 'name' && field !== 'age') {
        throw new Error('field mast be name or age.')
    }
    let dataPromise = 0
    await newReadFile(jsonFile, field, key).then(res => {
        dataPromise = res
    }).catch(rej => {
        dataPromise = rej
    })
    return dataPromise;
    
}

async function logSearchByField(jsonFile, field, key) {
    const data = await searchByField(jsonFile, field, key)
    console.log(data);
}


// logSearchByField('TRANSCRIPTIONS.json', 'age')

// console.log(await searchByField('TRANSCRIPTIONS.json', 'age'))

function calcDangerLevel(text) {
    let dungerLevel = 0
    const dangerWord = ['death', 'knife', 'bomb', 'attack']
    for (const word of dangerWord) {
        if (text.toLowerCase().includes(word)) {
            dungerLevel += 1
        }
    }
    return dungerLevel
}


function getFile(jsonFile) {
    return new Promise(res => {
        fs.readFile(jsonFile, 'utf8', (err, data) => {
            if (err) {
                console.error(err)
            } else {
                res(JSON.parse(data))
            }
        })
    })
}



async function findDangers(jsonFile) {
    let data;
    await getFile(jsonFile).then(res => {
        data = res   
    })
    const newData = []
    let result;
    for (const obj of data) {
        result = await searchByField('TRANSCRIPTIONS.json', 'age', obj.age)
        if (result === 'person was not found') {
            continue
        }
        const newObj = {
            age: obj.age,
            DangerLevel: [],
            sumDangerLevel: 0,
            average: 0
        }
        for (const res of result) {
            let dangerLevel = calcDangerLevel(res.content)
            if (dangerLevel > 0) {
                newObj.DangerLevel.push(dangerLevel)
                newObj.sumDangerLevel += dangerLevel
            }
        }
        if (newObj.DangerLevel.length !== 0) {
            newObj.average = newObj.sumDangerLevel / newObj.DangerLevel.length
        }
        newData.push(newObj)
    }
    let maxDangerAge = []
    for (const i of newData) {
        if (maxDangerAge.length < 3) {
            maxDangerAge.push(i)
        } else {
            for (const j of maxDangerAge) {
                if (i.average > j.average) {
                    maxDangerAge.splice(maxDangerAge.indexOf(j), 1, i)
                }
            }
        }
    }
    return maxDangerAge
}
findDangers('PEOPLE.json')

async function postMaxDanger() {
    const max = findDangers()
    const res = await fetch('https://spiestestserver.onrender.com/report', {
        method: 'POST',
        headers: {
            "Content-Type": "application/json"
        },
        body: JSON.stringify({max: max})
    })
    const data = await res.json()
    console.log(data);
}




export {
    getData,
    getCalls,
    logSearchByField,
    postMaxDanger,
}