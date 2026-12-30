import { useState } from 'react';
import { ArtboardStage } from './components/ArtboardStage';
import { MemoryBook } from './components/MemoryBook';
import { Preloader } from './components/Preloader';

export function App() {
  const [dateRevealed, setDateRevealed] = useState(false);

  return (
    <>
      <Preloader />
      <ArtboardStage>
        <MemoryBook
          dateRevealed={dateRevealed}
          onRevealDate={() => setDateRevealed(true)}
          onResetDateReveal={() => setDateRevealed(false)}
        />
      </ArtboardStage>
    </>
  );
}

export default App;
