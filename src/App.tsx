import { Hinnat } from './components/Hinnat.tsx'

function App() {
  return (
    <main>
      <h1>TöpseliSähkö</h1>
      <Hinnat paiva="today" />
      <Hinnat paiva="tomorrow" />
    </main>
  )
}

export default App
