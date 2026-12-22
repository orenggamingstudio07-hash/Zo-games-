////////////////////////////////////////////////////////////
// MAIN
////////////////////////////////////////////////////////////
var stageW=1280;
var stageH=768;
var contentW = 1024;
var contentH = 576;

/*!
 * 
 * START BUILD GAME - This is the function that runs build game
 * 
 */
function initMain(){
	if(!$.browser.mobile || !isTablet){
		$('#canvasHolder').show();	
	}
	
	initGameCanvas(stageW,stageH);
	buildGameCanvas();
	buildGameButton();
	if ( typeof buildScoreBoardCanvas == 'function' ) { 
		buildScoreBoardCanvas();
	}

	//memberpayment
	if(typeof memberData != 'undefined' && memberSettings.enableMembership){
		buildMemberRewardCanvas();
	}
	
	if(!enableFixedResult){
		initPhysics(stageW,stageH,wheelX,wheelY);
	}
	drawWheel();
	
	goPage('main');
	resizeCanvas();
}

var windowW=windowH=0;
var scalePercent=0;
var offset = {x:0, y:0, left:0, top:0};

/*!
 * 
 * GAME RESIZE - This is the function that runs to resize and centralize the game
 * 
 */
function resizeGameFunc(){
	setTimeout(function() {
		$('.mobileRotate').css('left', checkContentWidth($('.mobileRotate')));
		$('.mobileRotate').css('top', checkContentHeight($('.mobileRotate')));
		
		windowW = window.innerWidth;
		windowH = window.innerHeight;
		
		scalePercent = Math.min(windowW / stageW, windowH / stageH);
		
		var newCanvasW = Math.floor(stageW * scalePercent);
		var newCanvasH = Math.floor(stageH * scalePercent);
		
		offset.left = windowW - newCanvasW;
		offset.top = windowH - newCanvasH;
		offset.x = 0;
		offset.y = 0;
		
		$('canvas').css('width', newCanvasW);
		$('canvas').css('height', newCanvasH);
		
		$('canvas').css('left', (offset.left/2));
		$('canvas').css('top', (offset.top/2));
		
		$(window).scrollTop(0);
		
		resizeCanvas();
		if ( typeof resizeScore == 'function' ) { 
			resizeScore();
		}

		//memberpayment
		if(typeof memberData != 'undefined' && memberSettings.enableMembership){
			resizeMemberReward();
		}
	}, 100);	
}