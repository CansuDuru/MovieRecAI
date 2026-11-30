// src/App.jsx
import { BrowserRouter, Routes, Route } from 'react-router-dom'
import { LanguageProvider }   from './context/LanguageContext'
import { FavouritesProvider } from './context/FavouritesContext'
import { ChatProvider }       from './context/ChatContext'
import { ThemeProvider }      from './context/ThemeContext'
import { Header }             from './components/layout/Header'
import { Footer }             from './components/layout/Footer'
import { FilmStrip }          from './components/layout/FilmStrip'
import { Scanlines }          from './components/layout/Scanlines'
import { CornerMarks }        from './components/layout/CornerMarks'
import { HomePage }           from './pages/HomePage'
import { FavouritesPage }     from './pages/FavouritesPage'
import { MovieDetailPage }    from './pages/MovieDetailPage'
import { NotFoundPage }       from './pages/NotFoundPage'

const AppLayout = ({ children }) => (
  <>
    <Scanlines />
    <CornerMarks />
    <FilmStrip />

    <div className="flex flex-col min-h-screen md:mr-[38px]">
      <Header />
      <div className="flex-1">
        {children}
      </div>
      <Footer />
    </div>
  </>
)

const App = () => (
  <BrowserRouter>
    <ThemeProvider>
    <LanguageProvider>
      <FavouritesProvider>
        <ChatProvider>
          <AppLayout>
            <Routes>
              <Route path="/"              element={<HomePage />} />
              <Route path="/favourites"    element={<FavouritesPage />} />
              <Route path="/movies/:id"    element={<MovieDetailPage />} />
              <Route path="*"              element={<NotFoundPage />} />
            </Routes>
          </AppLayout>
        </ChatProvider>
      </FavouritesProvider>
    </LanguageProvider>
    </ThemeProvider>
  </BrowserRouter>
)

export default App
