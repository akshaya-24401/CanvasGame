 // --- MOCK GRAPHICS API ---

import { Player } from "./player.js";
import {Projectile} from "./projectile.js"
import { Enemy } from "./enemy.js";
const canvas = document.querySelector('canvas');
const ctx = canvas.getContext('2d');
const scoreEl = document.getElementById("scoreEl")
const startGame = document.querySelector('#start-game')
const modalEl = document.getElementById("modalEl")
const finalScoreEl = document.getElementById("finalScore")

canvas.width = innerWidth
canvas.height = innerHeight
const cwidth = canvas.width / 2;
const cheight = canvas.height / 2;


let player;
let projectiles;
let enemies;
let score;

function init(){
    player = new Player(cwidth, cheight, 30, "white")
    projectiles = []
    enemies = []
    score = 0;
    scoreEl.innerHTML = score;
}

function spawnEnemies(){
    setInterval(() => {
        //we want our thing to spawn from outside not somewhere on the screen
        let radius = (Math.random() * 20 ) + 20
        
        //everything was cross
        // let x = Math.random() < 0.5 ? 0 - radius : cwidth * 2 + radius
        // let y= Math.random() <0.5 ? (0-radius) : cheight * 2 + radius

        let x, y;
        if(Math.random() < 0.5){
            x = Math.random() < 0.5 ? 0 - radius : cwidth * 2 + radius
            y = Math.random() * canvas.height
        }
        else{
            x = Math.random() * canvas.width
            y = Math.random() < 0.5 ? 0 - radius : cheight * 2 + radius
        }

        //hsl can have a random no between 0 - 360
        let color = 360 * Math.random()
        const colors= `hsl(${color}, 50%, 50%)`
        const angle = Math.atan2(cheight - y,  cwidth - x)
        
        const velocity = {
            x: Math.cos(angle)*4,
            y: Math.sin(angle)*4
        }
        enemies.push(new Enemy(x,y,radius, colors, velocity))

    },2000)
}

function animate(){
    let animationId = requestAnimationFrame(animate)
    ctx.fillStyle = "rgba(0,0,0,0.1)"
    ctx.fillRect(0, 0, canvas.width, canvas.height)
    player.draw(ctx)
    projectiles.forEach((p, pInd) => {
        if(p.x + p.radius < 0 ||
            p.x-p.radius > canvas.width || 
            p.y+p.radius < 0 || 
            p.y+p.radius > canvas.height){
            setTimeout(() => {
                projectiles.splice(pInd, 1)
            },0)
        }
        p.draw(ctx)
    })
    if(projectiles.length < 1)
        console.log(projectiles)
        enemies.forEach((e, eInd) => {
            e.draw(ctx)
            const dist = Math.hypot(e.x - player.x, e.y - player.y)
            // centerEnemy + radius - centerPlayer + radius = 0
            if(dist - e.radius - player.radius < 1)
            {
                cancelAnimationFrame(animationId)
                finalScoreEl.innerHTML = score;
                modalEl.style.display = "flex"
            }
            projectiles.forEach((p, pInd) => {
                const dist = Math.hypot(e.x - p.x, e.y - p.y )
                //if i compare only the dist if i click only on the center of the enemy will i be able to hit the enemy
                if(dist - e.radius - p.radius < 1){
                    //when u hit an enemy there is a glitch because u are manipulating an array that is still iterating
                    //So setTimeout tells it finish the loop then remove
                    //small delay before staring something. 
                    score+=100;
                    scoreEl.innerHTML = score;
                    if(e.radius - 10 > 10 ){
                        e.radius-=10;
                        p.markedForDeletion = true
                        // setTimeout(() => {
                        //     projectiles.splice(pInd, 1);
                        // },0)    
                    }
                    else{
                        score+=250;
                        scoreEl.innerHTML = score;
                        // setTimeout(() => {
                        //     enemies.splice(eInd, 1)
                        //     projectiles.splice(pInd, 1);
                        // },0)
                        e.markedForDeletion = true;
                        p.markedForDeletion=true;
                    }
                }
            })
            
        })
        projectiles = projectiles.filter((p) => p.markedForDeletion === false)
        enemies = enemies.filter((e) => e.markedForDeletion === false)
}

addEventListener('click', (e) => {
    const angle = Math.atan2(e.clientY-cheight, e.clientX - cwidth)
    const velocity = {
        x: Math.cos(angle)*5,
        y: Math.sin(angle)*5
    }
    projectiles.push(new Projectile(cwidth, cheight, 10, "white", velocity))

})

startGame.addEventListener('click', (e) => {
    init();
    modalEl.style.display = "none"
    spawnEnemies()
    animate()

})
