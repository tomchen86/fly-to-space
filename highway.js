function startGame() { //startGame()為主要的遊戲執行區域。
    gameArea.start(); 
    backGround = new bg();
    airPlane = new player();
    myBullets = new bullet("bullet.png", 40);
    enemies = new enemy(15);
    enemiestwo = new enemytwo(5);
    enemyBullets = new bullet("enemybullets.png", 25);
    enemybulletsTwo =  new bullet("meteor.png", 5);
    myScore = new component("17px", " Helvetica, sans-serif", "text", 350, 850, "red");
    myLife = new component("17px", " Helvetica, sans-serif", "text", 10, 850, "red");
    ggTwo = new component("30px", " Helvetica, sans-serif", "text", 105, 450, "red");
    gg = new component("30px", " Helvetica, sans-serif", "text", 145, 300, "red");
    myShoot = new sound("laser.wav", 20, .12, 20)
    explo = new sound("explosion.wav", 20, .12, 2)
}

var gameArea = { //gameArea負責畫布運作。與上課交的一樣。靠gameArea.start()在StartGame運行。
    canvas : document.createElement('canvas'),
    start : function() {
        this.canvas.width = 480;
        this.canvas.height = 860;
        this.context = this.canvas.getContext("2d");
        document.body.insertBefore(this.canvas, document.body.childNodes[0]);
        this.interval = setInterval(updateGame, 10);
        //註冊鍵盤事件，按下去true，放開false。
        addEventListener('keydown', function(e) { 
            gameArea.key = (gameArea.key || [] );
            gameArea.key[e.code] = true;
        })
        addEventListener('keyup', function(e) {gameArea.key[e.code] = false})
    },
    clear: function() {
        this.context.clearRect(0,0, this.canvas.width, this.canvas.height);
    }

}
function component(width, height, src , x, y, color){
    //上課所教的物件原型，有基本的屬性。
    this.width = width;
    this.height = height;
    this.x = x;
    this.y = y;
    this.moveX = 0;
    this.moveY = 0;
    this.initial = false;
    this.image = new Image();
    this.src = src;
    this.color = color;
    //新的位置是舊的位置加上一次速度。
    this.newPos = function() {
        this.x += this.moveX;
        this.y += this.moveY;
    }
    //更新。分辨是否初始化如果否則畫出來，如果是則清除
    this.update = function() {
        let ctx = gameArea.context;
        if(!this.initial) {
            //如果捷徑填的是text，就做文字處理。
            if(this.src == "text"){
                ctx.font = this.width + " " + this.height;
                ctx.fillStyle = this.color;
                ctx.fillText(this.text, this.x, this.y);

            }
            else {   
                this.image.src = this.src;
                ctx.drawImage(
                    this.image, 
                    this.x, 
                    this.y,
                    this.width, 
                    this.height
                );
          }
        }
        else {
            this.moveX = 0;
            this.moveY = 0;
            this.x = x;
            this.y = y;
            ctx.clearRect(
                this.image, 
                this.x, 
                this.y,
                this.width, 
                this.height
            );
        }
        this.newPos();
    }
    //物件碰撞處理，當圖案重疊即判定為碰撞。
    this.crashWith = function(other) {
        var myleft = this.x;
        var myright = this.x + (this.width);
        var mytop = this.y;
        var mybottom = this.y + (this.height);
        var otherleft = other.x;
        var otherright = other.x + (other.width);
        var othertop = other.y;
        var otherbottom = other.y + (other.height);
        var crash = true;
        if(!this.initial){        
            if ((mybottom < othertop) || (mytop > otherbottom) || (myright < otherleft) || (myleft > otherright)) {
            crash = false;
            }
            return crash;
        }
    }
}
function sound(src, size, vol, rate) {//聲音的函數
    //因為子彈需要同時發出多種聲音，所以也用陣列儲存。
    var pool = [];
    this.pool = pool;
    var n = 0;
    var count = 0;
    for  (var i = 0; i < size; i++) {
        laser = new Audio(src);
        laser.volume = vol;
        laser.load();
        pool[i] = laser;
    }
    //只播放陣列中，尚未播放的聲音，或是播放完的聲音。
    this.play = function(){
        count = count + 1;
        if(count >= rate) {
            if(pool[n].currentTime == 0 || pool[n].ended) {
                    pool[n].play();
                }
                n = (n + 1) % size;
                count = 0;
        }
    }
}
function player() {//玩家所操控飛船的物件，繼承自component
    this.lives = 5;  
    this.cantHurt = false;
    this.t = 0;
    //為了達成復活閃爍，但又不初始化物件，特地令出此函數，指擦掉畫布上的物件。
    this.claer = function(){
        gameArea.context.clearRect(
        this.image, 
        this.x, 
        this.y,
        this.width, 
        this.height
        );
    }
    //只要物件位置大於畫布，就停止移動。
    this.hitBorder = function () {
        let leftBottom = gameArea.canvas.height - this.height;
        let leftRight = gameArea.canvas.width - this.width;
        if (this.x > leftRight) { this.x = leftRight; }
        if (this.y > leftBottom) { this.y = leftBottom; }
        if (this.y < 0) { this.y = 0; }
        if (this.x < 0) { this.x = 0; }
    }
    //只要不是無敵狀態，生命也不是零，確認被撞擊後，就扣一生命，
    //並回到出生位置、進入無敵狀態(cantHurt)。
    this.destro = function() {
        let damge =false;
        if(!this.cantHurt&&!this.lives == 0) {
            for(let i =0 ;i < enemies.max; i++) {
                if(this.crashWith(enemies.pool[i])) {
                    damge = true;;       
                }
            }
            for(let i =0 ;i < 25; i++) {
                if(this.crashWith(enemyBullets.pool[i])) {
                    damge = true;       
                }
            }
            for(let i =0 ;i < 5; i++) {
                if(this.crashWith(enemiestwo.pool[i])) {
                    damge = true;
                }
            }
        }
        if(damge == true) {
            this.x = 225;
            this.y = 700;
            this.lives --; 
            this.cantHurt = true; 
        }
        //當生命歸零時，就印出game over字樣，
        //並且告訴玩家按Eneter鍵可以重新開始遊戲。並放大玩家最終得到的分數。
        if(this.lives == 0) {
            this.initial = true;
            gg.text = "GAME OVER";
            gg.update();
            ggTwo.text = "Press Enter To Start"
            ggTwo.update()
            myScore.x = 145;
            myScore.y = 650;
            myScore.color = "yellow";
            myScore.height = "30px";
            if(gameArea.key && gameArea.key['Enter']) { location.reload() };
        }
    }
    //用t來計時，在t加0.2到100之前，都是無敵的。
    this.invin = function() {
        if(this.cantHurt) {
            this.t += 0.2;
            if(parseInt(this.t) == 100){
                this.t=0;
                this.cantHurt = false;
            }
        }
    }
    //起始時，是只有一排子彈的飛船，當擊殺敵人數大於60、200、400，
    //子彈會依序變為，2、3、4排，並有相應的外型變化。
    this.upgrade = function() {  
        if(enemies.deads>=400) {
            this.src = "shipLV4.png";
            myBullets.firefour(
                airPlane.x + airPlane.width/4-2.5, airPlane.y,
                airPlane.x + airPlane.width/2, airPlane.y,
                airPlane.x + airPlane.width*3/4+3,airPlane.y,
                -4, 20
                );
        }
        else if(enemies.deads>=200) {
            this.src = "shipLV3.png";
            myBullets.firethree(
                airPlane.x + airPlane.width/4-2.5, airPlane.y,
                airPlane.x + airPlane.width/2, airPlane.y,
                airPlane.x + airPlane.width*3/4+3,airPlane.y,
                -4, 20
                );
        }
        else if(enemies.deads>=60) {
            this.src = "shipLV2.png";
            myBullets.firetwo(
                airPlane.x + airPlane.width/4-2.5, airPlane.y,
                airPlane.x + airPlane.width*3/4+3, airPlane.y,
                -4, 20
                );
        }
        else{
            myBullets.fire(airPlane.x + airPlane.width/2, airPlane.y, -5, 20);
        }
    }
    //鍵盤按下WASD就會賦予飛船速度，按下Space就會開火。
    this.work = function() {
        this.moveX = 0;
        this.moveY = 0;
        if(gameArea.key && gameArea.key['KeyA']) {this.moveX = -3;};
        if(gameArea.key && gameArea.key['KeyD']) {this.moveX =  3;};
        if(gameArea.key && gameArea.key['KeyW']) {this.moveY = -3;};
        if(gameArea.key && gameArea.key['KeyS']) {this.moveY =  3;};
        this.hitBorder();
        this.destro();
        this.invin();
        //運用無敵時的計時器，固定頻率的閃爍。
        if(this.cantHurt && parseInt(this.t)%2 == 1 ){
            this.newPos();
            this.claer();}
        else{this.update();}
        if(gameArea.key && gameArea.key['Space']&&this.lives != 0) {
            myShoot.play();
            this.upgrade();
        }
    }
}
player.prototype = new component(40, 40, "shipLV1.png", 225, 700);
function enemy(max) {//第一種敵人的函數，因為敵人為複數，所以用到了陣列儲存。
    this.pool= (this.pool || [] );
    var pool = this.pool;
    this.max = max;
    //把每一個陣列new物件，再令其初始化。
    for (let i =0 ;i < max; i++) {
        pool[i] = new component(40, 40, "enemy.png", 30, -50);;
        pool[i].initial = true;
    }
    this.deads = 0;//一開始的死亡數為零。
    //Upgrade：初始敵人只有四個，當殺超過15個後，
    //變成八個。最後，殺超過70人，變成13個。
    this.upgrade = function(){
        if(this.deads >=70){
            max = 13;
        }
        else if(this.deads >=15){max = 8;}
        else {max = 4;}
    }
    //隨機生成，只要是初始化的物件就會賦予隨機速度與位置，令其生成。
    this.born = function(){
        let i = getRandom(max);
        if(pool[i].initial) {
            pool[i].initial = false;
            pool[i].moveX = -Math.random()*1;
            pool[i].moveY = 0.5 + Math.random()*1;
            pool[i].x = Math.random()*480;
            
        }
    } 
    this.hitBorder = function () {
        for(let i =0 ;i < max; i++) {; 
            let leftRight = gameArea.canvas.width - pool[i].width;
            if (pool[i].x > leftRight) { pool[i].moveX= -3; }
            if (pool[i].y > gameArea.canvas.height) { pool[i].initial = true; }
            if (pool[i].x < 0) { pool[i].moveX= 3; }
        } 
    }
    //撞到玩家的子彈就初始化，並且把玩家的子彈排到陣列末端。死亡數加一。
    this.destro = function(bullet) {
        for (let i =0 ;i < max  ; i++) {
            if(!pool[i].initial) {
                for (let j =0 ;j < 40; j++) {
                    if(this.pool[i].crashWith(bullet.pool[j])) {
                        pool[i].initial = true;
                        this.deads++;
                        myBullets.pool[j].initial = true;
                        myBullets.pool.push(myBullets.pool.splice(j,1)[0]); 
                        explo.play();
                    }
                }
            }
        }
    }
    //共用彈夾，隨機分配發射。
    this.fire = function() {
        let i = getRandom(max);
        if(!pool[i].initial){
            enemyBullets.fire(
                pool[i].x + pool[i].width/2,
                pool[i].y + pool[i].height, 
                2, 30
            );
        }
    }
    //集中須更新函數，一起執行。
    this.work = function() {
        this.upgrade();
        this.born();
        this.hitBorder();
        this.destro(myBullets);
        for (let i =0 ;i < max; i++) {
            this.pool[i].update();
        }
        this.fire();
    }
}
function enemytwo() {//第二種敵人，原型為第一種敵人。
    let pool = this.pool;
    let bornX = 0; 
    let ini = true;
    //第二種敵人的數量只有五個，並且列隊一起出生。
    //改變第二種敵人的外型。  
    for (let i =0 ;i < 5; i++) {
        pool[i].src = "enemyTwo.png";
    }
    //生成機率，一開始不會生成，擊殺五十個敵人後，生成機率1/500，100人1/200
    //200人後，會接著連續生存。
    this.upgrade = function(){
        if(enemies.deads>=200){
            ini = true;
        }
        if(enemies.deads>=100){
            let t = getRandom(200);
            if(t >= 199){console.log(t);
                ini = true;}
            else{ini = false;}
        }
        if(enemies.deads>=50){
            let t = getRandom(500);
            if(t >= 499){console.log(t);
                ini = true;}
            else{ini = false;}
        }
        else {ini = false;}
    }
    //因為是五隻一起出生，所以用變數ini來確認，是否五個敵人的狀態都是初始化的。
    //確認之後，固定速度，並一個接著一個出生。
    this.born = function(){
        for (let i =0 ;i < 5; i++) {
            if(!pool[i].initial) {ini = false;}
        }
        if(ini) {
            bornX = 100+Math.random()*280;
            for (let i =0 ;i < 5; i++) {
                ini = false; 
                pool[i].initial = false;
                pool[i].moveX = -1;
                pool[i].moveY = 1;
                pool[i].x = bornX+i*10;
                pool[i].y = -40-i*45;
                enemybulletsTwo.pool[i].height = 40;
                enemybulletsTwo.pool[i].width = 40;
            }
        }
    }
    //出生的X軸位置，左右連貫移動+-100px。
    this.hitBorder = function() {
        for (let i =0 ;i < 5; i++) {
           if (pool[i].x == bornX +100 || pool[i].x == bornX -100){
            pool[i].moveX = -pool[i].moveX;
           }
           if (pool[i].y > gameArea.canvas.height) { pool[i].initial = true; }
        }
        
    }
    //發射出少量隕石。
    this.fire = function(){
        let i = getRandom(5);
        if(!pool[i].initial){
            enemybulletsTwo.fire(
                pool[i].x + pool[i].width/2,
                pool[i].y + pool[i].height, 
                3.5, 40
            );
        }
    }
}
enemytwo.prototype = new enemy(5);
function bullet(src, max) {//各種子彈的原型函數。
    //數量也是複數，所以儲存在陣列當中。
    this.pool= (this.pool || [] );
    var pool = this.pool
    let count = 0;
    for (let i =0 ;i < max; i++) {
        pool[i] = new component(2, 10, src, -500, 500);
        pool[i].initial = true;

    }
    //當陣列末端物件是初始化狀態時，就讓子彈物件出生，並賦予它基本屬性，
    //再把它移到陣列首端。
    this.born = function(x, y, moveY, moveX) {
        if(pool[max - 1 ].initial) {     
            pool[max - 1 ].x = x - pool[max - 1 ].width/2;
            pool[max - 1 ].y = y;
            pool[max - 1 ].moveY = moveY;
            pool[max - 1 ].moveX = moveX;
            pool[max - 1 ].initial = false;
            pool.unshift(pool.pop());
        }
    }
    //因為開火要有間隔，所以用count當作計數器，當count到達一定大小才射出子彈，
    //如此，就算按住空白鍵，也不會一此把子彈發射完。
    this.fire = function(x, y, moveY, rate) {
        count = count + 1;
        if(count >= rate) {     
            this.born(x, y, moveY, 0)
            count = 0;
        }
    }
    //因應飛船升級，一次發射兩個彈道，以此類推，Firethree, FireFour。
    this.firetwo = function(x1, y1, x2, y2, moveY, rate){
        count = count + 1;
        if(count >= rate) {     
            this.born(x1, y1, moveY, 0)
            this.born(x2, y2, moveY, 0)
            count = 0;
        }
    }
    this.firethree = function(x1, y1, x2, y2, x3, y3, moveY, rate){
        count = count + 1;
        if(count >= rate) {     
            this.born(x1, y1, moveY, 0)
            this.born(x2, y2, moveY, 0)
            this.born(x3, y3, moveY, 0)
            count = 0;
        }
    }
    this.firefour = function(x1, y1, x2, y2, x3, y3, moveY, rate){
        count = count + 1;
        if(count >= rate) {     
            this.born(x1, y1, moveY, 0)
            this.born(x2, y2, moveY, 0)
            this.born(x3, y3, moveY, 0)
            this.born(x3, y3, moveY, 0.5)
            this.born(x1, y1, moveY, -0.5)
            count = 0;
        }
    }
    //但凡子彈超出螢幕或是擊中敵人(見enemy.destro)，子彈會被初始
    //化，並塞回陣列末端。如此，就會向彈匣一樣，射出的子彈到首端冷卻，任務完成
    //的子彈到末端待發射。
    this.recall = function() {
        for (let i =0 ;i < max; i++) {
            if(!pool[i].initial) {
                if(pool[i].y < 0 - pool[i].height ||pool[i].y > gameArea.canvas.height||pool[i].x < 0||pool[i].x > gameArea.canvas.width){
                    pool[i].initial = true;
                    pool.push(pool.splice(i,1)[0]);                        
                }
            }
            else break ;
        }
        
    }
    this.work = function() {
        for(let i =0 ;i < max; i++) {
            pool[i].update();
        }
        this.recall();
    }
}
function bg() {//背景，Component為其原型。
    this.height = gameArea.canvas.height;
    this.width = gameArea.canvas.width ;
    //因為一張圖向下移動會有空白的地方，所以在空白處補上第二張圖。
    this.redraw = function() {
        gameArea.context.drawImage(this.image,
        this.x,
        this.y -  this.height,
        this.width, 
        this.height)

        if (this.y >= gameArea.canvas.height) {this.y = 0;}
    }
    //物件向下固定速度移動。
    this.work = function(){
        this.moveY = 1;
        this.moveX = 0;
        this.redraw();       
        this.update();   
    }
}
bg.prototype = new component(0, 0, "bg.png", 0, 0);
function getRandom(x){
    return Math.floor(Math.random()*x);
};

function updateGame() {//最後把每個須更新的函數集中在此執行。
    gameArea.clear();
    backGround.work();
    airPlane.work();
    enemies.work();
    enemiestwo.work();
    enemyBullets.work();
    enemybulletsTwo.work();
    myBullets.work();
    //分數為各種敵人擊殺數乘十。
    myScore.text = "SCORE: " + (enemies.deads+enemiestwo.deads)*10;
    myScore.update();
    myLife.text = "Lives:" + airPlane.lives;
    myLife.update();

}