import { useState, useEffect } from 'react';
import './App.css';

import quartzImg from './assets/images/quartz.png';
import feldsparImg from './assets/images/feldspar.png';
import biotiteImg from './assets/images/biotite.png';
import pyroxeneImg from './assets/images/pyroxene.png';
import olivineImg from './assets/images/olivine.png';
import calciteImg from './assets/images/calcite.png'; 
import magnetiteImg from './assets/images/magnetite.png'; 
import playerImg from './assets/images/player.png';

// 🌟 결과 화면용 플레이어 이미지를 추가로 import 합니다.
import player2Img from './assets/images/player2.png';
import player3Img from './assets/images/player3.png';

const MINERAL_DATA = {
  quartz: { name: '석영', image: quartzImg, color: '#e0f7fa' },
  feldspar: { name: '장석', image: feldsparImg, color: '#ffe0b2' },
  biotite: { name: '흑운모', image: biotiteImg, color: '#424242' },
  pyroxene: { name: '휘석', image: pyroxeneImg, color: '#2e7d32' },
  olivine: { name: '감람석', image: olivineImg, color: '#8bc34a' },
  calcite: { name: '방해석', image: calciteImg, color: '#f5f5dc' },
  magnetite: { name: '철광석', image: magnetiteImg, color: '#37474f' }, 
};

const ROCK_RECIPES = [
  { id: 'granite', name: '화강암', minerals: ['quartz', 'feldspar', 'biotite'], env: 'slow', desc: '지하 깊은 곳에서 천천히 식은 밝은색 심성암' },
  { id: 'rhyolite', name: '유문암', minerals: ['quartz', 'feldspar', 'biotite'], env: 'fast', desc: '지표 부근에서 빠르게 식은 밝은색 화산암' },
  { id: 'gabbro', name: '반려암', minerals: ['pyroxene', 'feldspar', 'olivine'], env: 'slow', desc: '지하 깊은 곳에서 천천히 식은 어두운색 심성암' },
  { id: 'basalt', name: '현무암', minerals: ['pyroxene', 'feldspar', 'olivine'], env: 'fast', desc: '지표 부근에서 빠르게 식은 어두운색 화산암' },
  { id: 'limestone', name: '석회암', minerals: ['calcite'], env: 'sedimentary', desc: '방해석 등이 물밑에 가라앉아 굳어진 퇴적암' }
];

function App() {
  const [gameState, setGameState] = useState('ready');
  const [timeLeft, setTimeLeft] = useState(150);
  const [score, setScore] = useState(0);

  const [currentQuiz, setCurrentQuiz] = useState(null);
  const [selectedMinerals, setSelectedMinerals] = useState([]);
  const [selectedEnv, setSelectedEnv] = useState(null); 
  const [feedback, setFeedback] = useState({ status: 'idle', message: '광물과 생성 환경을 선택한 후 정답을 확인하세요!' });

  const [isFeverTime, setIsFeverTime] = useState(false);
  const [feverTriggers, setFeverTriggers] = useState([]); 
  const [feverEndTime, setFeverEndTime] = useState(null); 

  useEffect(() => {
    let timer;
    if (gameState === 'playing' && timeLeft > 0) {
      timer = setInterval(() => {
        setTimeLeft((prevTime) => prevTime - 1);
      }, 1000);
    } else if (timeLeft === 0 && gameState === 'playing') {
      setGameState('end');
      setIsFeverTime(false);
    }
    return () => clearInterval(timer);
  }, [gameState, timeLeft]);

  useEffect(() => {
    if (gameState === 'playing') {
      if (feverTriggers.includes(timeLeft) && !isFeverTime) {
        setIsFeverTime(true);
        setFeverEndTime(timeLeft - 10); 
        resetBoard(); 
        setFeverTriggers(prev => prev.filter(t => t !== timeLeft)); 
      }
      if (isFeverTime && timeLeft === feverEndTime) {
        setIsFeverTime(false);
        setFeverEndTime(null);
        generateRandomQuiz(); 
      }
    }
  }, [timeLeft, gameState, feverTriggers, isFeverTime, feverEndTime]);

  const startGame = () => {
    setScore(0);
    setTimeLeft(150); 
    setGameState('playing');
    setIsFeverTime(false);
    setFeverEndTime(null);
    
    const trigger1 = Math.floor(Math.random() * 41) + 90; 
    const trigger2 = Math.floor(Math.random() * 41) + 30; 
    setFeverTriggers([trigger1, trigger2]);

    generateRandomQuiz();
  };

  const generateRandomQuiz = () => {
    let randomIndex;
    do {
      randomIndex = Math.floor(Math.random() * ROCK_RECIPES.length);
    } while (currentQuiz && ROCK_RECIPES[randomIndex].id === currentQuiz.id);
    
    setCurrentQuiz(ROCK_RECIPES[randomIndex]);
    resetBoard();
  };

  const resetBoard = () => {
    setSelectedMinerals([]);
    setSelectedEnv(null);
    setFeedback({ status: 'idle', message: '광물과 생성 환경을 선택한 후 정답을 확인하세요!' });
  };

  const toggleMineral = (mineralKey) => {
    if (feedback.status === 'success') return;
    setSelectedMinerals(prev => {
      if (prev.includes(mineralKey)) return prev.filter(key => key !== mineralKey);
      return [...prev, mineralKey];
    });
  };

  const handleFeverClick = () => {
    setScore(prev => prev + 1);
  };

  const checkAnswer = () => {
    if (selectedMinerals.length === 0) {
      setFeedback({ status: 'error', message: '조합대에 광물을 먼저 올려주세요!' });
      return;
    }
    if (!selectedEnv) {
      setFeedback({ status: 'error', message: '생성 환경(냉각/퇴적)을 선택해주세요!' });
      return;
    }

    const targetMinerals = currentQuiz.minerals;
    const isCorrectMinerals = 
      selectedMinerals.length === targetMinerals.length &&
      targetMinerals.every(m => selectedMinerals.includes(m));
    const isCorrectEnv = selectedEnv === currentQuiz.env;

    if (isCorrectMinerals && isCorrectEnv) {
      // 🌟 문제 정답 시 10점 획득으로 변경!
      setScore(prev => prev + 10);
      setFeedback({ status: `success`, message: `🎉 정답! ${currentQuiz.desc}인 ${currentQuiz.name} 완성! (+10점) 🎉` });
    } else if (!isCorrectMinerals && isCorrectEnv) {
      setFeedback({ status: 'error', message: '환경은 맞았지만, 광물 조합이 틀렸습니다.' });
    } else if (isCorrectMinerals && !isCorrectEnv) {
      setFeedback({ status: 'error', message: '광물은 맞았지만, 생성 환경(냉각/퇴적)이 틀렸습니다.' });
    } else {
      setFeedback({ status: 'error', message: '광물 조합과 생성 환경 모두 틀렸습니다.' });
    }
  };

  if (gameState === 'ready') {
    return (
      <div className="App full-screen">
        <div className="center-card">
          <h1>⏱️ 150초 타임어택: 암석 만들기 ⏱️</h1>
          <p>150초 동안 최대한 많은 암석을 만들어보세요!</p>
          <ul className="rules-list">
            <li>지시된 암석에 맞는 광물을 고르세요. <strong>(정답 시 +10점)</strong></li>
            <li>알맞은 생성 환경(냉각/퇴적)을 선택하세요.</li>
            <li>🚨 <strong>숨겨진 보너스:</strong> 게임 중 나타나는 피버 타임(2회)을 놓치지 마세요!</li>
          </ul>
          <button className="start-btn" onClick={startGame}>게임 시작하기</button>
        </div>
      </div>
    );
  }

  // 🌟 게임 종료 화면 전면 수정 (이미지 분기 처리 및 문구 변경)
  if (gameState === 'end') {
    const isHighscore = score >= 200; // 200점 이상인지 판별

    return (
      <div className="App full-screen">
        <div className="center-card end-card">
          <h1>⏰ 시간 종료! ⏰</h1>
          <p>당신의 최종 기록은...</p>
          
          {/* 점수 표시 (트로피 이모지 제거) */}
          <div className="final-score-display">
            <h2 className="score-text">{score}점</h2>
          </div>
          
          {/* 점수에 따른 결과 이미지 및 문구 표시 */}
          <div className="result-character">
            <img 
              src={isHighscore ? player2Img : player3Img} 
              alt={isHighscore ? "성공한 플레이어" : "실패한 플레이어"} 
              className="result-image"
            />
            <p className="result-message">
              {isHighscore ? '당신은 진정한 돌파쿵야!' : '당신.. 돌이세요?'}
            </p>
          </div>

          <button className="start-btn" onClick={startGame}>다시 도전하기 ↻</button>
        </div>
      </div>
    );
  }

  const formatTime = (seconds) => {
    const m = Math.floor(seconds / 60);
    const s = seconds % 60;
    return `${m}:${s < 10 ? '0' : ''}${s}`;
  };

  return (
    <div className={`App ${isFeverTime ? 'fever-mode-bg' : ''}`}>
      <header className={`App-header ${isFeverTime ? 'fever-header' : ''}`}>
        <div className="header-top">
          <h1>⛏️채굴지옥⛏️</h1>
          <div className="status-board">
            <div className={`time-left ${timeLeft <= 10 ? 'hurry' : ''} ${isFeverTime ? 'fever-timer' : ''}`}>
              ⏳ {formatTime(timeLeft)}
            </div>
            <div className="current-score">
              🏆 {score}점
            </div>
          </div>
        </div>
        
        <div className="quiz-container">
          <img src={playerImg} alt="Player" className={`player-avatar ${isFeverTime ? 'shake-animation' : ''}`} />
          
          <div className={`speech-bubble fade-in ${isFeverTime ? 'fever-bubble' : ''}`}>
            {isFeverTime ? (
              <>
                <span className="bubble-instruction">🔥 철광석 발견! 🔥</span>
                <h2 className="target-rock-name" style={{color: '#d35400'}}>철광석을 마구 캐내세요!!</h2>
              </>
            ) : (
              <>
                <span className="bubble-instruction">다음 암석을 빠르게 만드세요!</span>
                <h2 className="target-rock-name">{currentQuiz.name}</h2>
              </>
            )}
          </div>
        </div>
      </header>

      <main className="game-container">
        <div className="left-panel">
          <section className="inventory-section">
            {isFeverTime ? (
              <>
                <h3 className="fever-title">⛏️ 미친 듯이 클릭하세요! ⛏️</h3>
                <div className="mineral-grid fever-grid">
                  {Array.from({ length: 8 }).map((_, idx) => (
                    <button
                      key={`fever-${idx}`}
                      className="mineral-card fever-card"
                      onMouseDown={handleFeverClick} 
                      style={{ 
                        backgroundImage: `url(${MINERAL_DATA.magnetite.image})`,
                        backgroundColor: '#ffecb3',
                        backgroundSize: 'contain'
                      }}
                    >
                      <div className="mineral-name-wrapper fever-text-wrapper">
                        <span className="mineral-name fever-text">철광석 +1</span>
                      </div>
                    </button>
                  ))}
                </div>
              </>
            ) : (
              <>
                <h3>1. 광물 선택 (필요한 광물 모두 클릭)</h3>
                <div className="mineral-grid">
                  {Object.keys(MINERAL_DATA)
                    .filter(key => key !== 'magnetite')
                    .map((key) => {
                    const mineral = MINERAL_DATA[key];
                    const isSelected = selectedMinerals.includes(key);
                    const isLargeImg = key === 'calcite';

                    return (
                      <button
                        key={key}
                        className={`mineral-card ${isSelected ? 'selected' : ''}`}
                        onClick={() => toggleMineral(key)}
                        style={{ 
                          backgroundImage: `url(${mineral.image})`,
                          backgroundColor: isSelected ? 'rgba(255,255,255,0.7)' : mineral.color,
                          backgroundSize: isLargeImg ? 'contain' : '70% contain'
                        }}
                        disabled={feedback.status === 'success'}
                      >
                        <div className="mineral-name-wrapper">
                          <span className="mineral-name">{mineral.name}</span>
                        </div>
                      </button>
                    );
                  })}
                </div>
              </>
            )}
          </section>

          {!isFeverTime && (
            <section className="cooling-section fade-in">
              <h3>2. 생성 환경 (냉각/퇴적) 선택</h3>
              <div className="cooling-buttons">
                <button 
                  className={`cooling-btn ${selectedEnv === 'fast' ? 'active' : ''}`}
                  onClick={() => setSelectedEnv('fast')}
                  disabled={feedback.status === 'success'}
                >
                  🌋 지표면 (빠르게 냉각)
                </button>
                <button 
                  className={`cooling-btn ${selectedEnv === 'slow' ? 'active' : ''}`}
                  onClick={() => setSelectedEnv('slow')}
                  disabled={feedback.status === 'success'}
                >
                  ⛰️ 지하 깊은 곳 (천천히 냉각)
                </button>
                <button 
                  className={`cooling-btn ${selectedEnv === 'sedimentary' ? 'active' : ''}`}
                  onClick={() => setSelectedEnv('sedimentary')}
                  disabled={feedback.status === 'success'}
                >
                  🌊 물밑 (퇴적 작용)
                </button>
              </div>
            </section>
          )}
        </div>

        {!isFeverTime ? (
          <section className="combination-section fade-in">
            <h3>조합대 상황</h3>
            <div className="workbench">
              <div className="selected-minerals-display">
                {selectedMinerals.length === 0 ? <p className="placeholder-text">선택된 광물이 없습니다.</p> : 
                  selectedMinerals.map(key => (
                    <span key={key} className="badge" style={{backgroundColor: MINERAL_DATA[key].color}}>
                      <img src={MINERAL_DATA[key].image} alt={MINERAL_DATA[key].name} className="workbench-mineral-img" />
                      {MINERAL_DATA[key].name}
                    </span>
                  ))
                }
              </div>
              <div className="selected-cooling-display">
                <strong>현재 설정된 환경: </strong>
                {selectedEnv === 'fast' ? '지표면 (빠르게 냉각)' : 
                 selectedEnv === 'slow' ? '지하 깊은 곳 (천천히 냉각)' : 
                 selectedEnv === 'sedimentary' ? '물밑 (퇴적 작용)' : '미선택'}
              </div>
            </div>

            <div className={`feedback-box ${feedback.status}`}>
              {feedback.message}
            </div>

            <div className="control-buttons">
              {feedback.status !== 'success' ? (
                <button className="submit-btn" onClick={checkAnswer}>정답 확인하기</button>
              ) : (
                <button className="next-quiz-btn fade-in" onClick={generateRandomQuiz}>
                  다음 문제로 넘어가기 ➔
                </button>
              )}
            </div>
          </section>
        ) : (
          <section className="combination-section fever-overlay fade-in">
            <h2>🔥 FEVER TIME 🔥</h2>
            <p>10초 동안 철광석을 빠르게 클릭하여 점수를 올리세요!</p>
          </section>
        )}
      </main>
    </div>
  );
}

export default App;