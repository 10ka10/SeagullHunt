import { useGameState } from "../lib/stores/useGameState";
import { useAudio } from "../lib/stores/useAudio";

const GameUI = () => {
  const { 
    gamePhase, 
    score, 
    ammo, 
    timeLeft, 
    highScore,
    startGame, 
    resetGame 
  } = useGameState();
  
  const { isMuted, toggleMute } = useAudio();

  if (gamePhase === 'ready') {
    return (
      <div className="absolute inset-0 flex items-center justify-center bg-black bg-opacity-50">
        <div className="text-center p-8 bg-white rounded-lg shadow-lg max-w-md">
          <h1 className="text-4xl font-bold text-gray-800 mb-4">Seagull Hunt</h1>
          <p className="text-gray-600 mb-6">
            Hunt seagulls in the beautiful canals of Amsterdam!
          </p>
          <div className="text-sm text-gray-500 mb-6">
            <p>• Use WASD or Arrow Keys to move</p>
            <p>• Press SPACE to shoot</p>
            <p>• You have 60 seconds and 30 shots</p>
          </div>
          <button
            onClick={startGame}
            className="px-6 py-3 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors font-semibold"
          >
            Start Game
          </button>
          {highScore > 0 && (
            <p className="text-gray-600 mt-4">High Score: {highScore}</p>
          )}
        </div>
      </div>
    );
  }

  if (gamePhase === 'ended') {
    return (
      <div className="absolute inset-0 flex items-center justify-center bg-black bg-opacity-50">
        <div className="text-center p-8 bg-white rounded-lg shadow-lg max-w-md">
          <h2 className="text-3xl font-bold text-gray-800 mb-4">Game Over!</h2>
          <p className="text-xl text-gray-700 mb-2">Final Score: {score}</p>
          {score > highScore && (
            <p className="text-green-600 font-semibold mb-4">New High Score!</p>
          )}
          <button
            onClick={resetGame}
            className="px-6 py-3 bg-green-600 text-white rounded-lg hover:bg-green-700 transition-colors font-semibold"
          >
            Play Again
          </button>
        </div>
      </div>
    );
  }

  // Playing state UI
  return (
    <>
      {/* Enhanced Crosshair */}
      <div className="absolute top-1/2 left-1/2 transform -translate-x-1/2 -translate-y-1/2 pointer-events-none">
        <div className="relative">
          {/* Main crosshair */}
          <div className="w-8 h-8 border-2 border-white rounded-full flex items-center justify-center shadow-lg">
            <div className="w-2 h-2 bg-white rounded-full"></div>
          </div>
          {/* Crosshair lines */}
          <div className="absolute top-1/2 left-1/2 transform -translate-x-1/2 -translate-y-1/2">
            <div className="w-4 h-0.5 bg-white absolute -translate-x-1/2 -translate-y-1/2 left-1/2 top-1/2 rotate-0"></div>
            <div className="w-4 h-0.5 bg-white absolute -translate-x-1/2 -translate-y-1/2 left-1/2 top-1/2 rotate-90"></div>
          </div>
        </div>
      </div>

      {/* Game stats */}
      <div className="absolute top-4 left-4 bg-black bg-opacity-70 text-white p-4 rounded-lg">
        <div className="text-xl font-bold">Score: {score}</div>
        <div className="text-lg">Ammo: {ammo}</div>
        <div className="text-lg">Time: {timeLeft}s</div>
      </div>

      {/* Controls info */}
      <div className="absolute top-4 right-4 bg-black bg-opacity-70 text-white p-4 rounded-lg text-sm">
        <div>WASD: Move</div>
        <div>SPACE: Shoot</div>
        <button 
          onClick={toggleMute}
          className="mt-2 px-2 py-1 bg-gray-600 hover:bg-gray-500 rounded text-xs"
        >
          Sound: {isMuted ? 'OFF' : 'ON'}
        </button>
      </div>

      {/* Low ammo warning */}
      {ammo <= 5 && ammo > 0 && (
        <div className="absolute bottom-4 left-1/2 transform -translate-x-1/2 bg-red-600 text-white px-4 py-2 rounded-lg">
          Low Ammo: {ammo} shots left!
        </div>
      )}

      {/* No ammo warning */}
      {ammo === 0 && (
        <div className="absolute bottom-4 left-1/2 transform -translate-x-1/2 bg-red-800 text-white px-4 py-2 rounded-lg">
          Out of Ammo!
        </div>
      )}
    </>
  );
};

export default GameUI;