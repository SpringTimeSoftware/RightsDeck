import "./i18n";
import { BrowserRouter as Router, Routes, Route } from 'react-router-dom';
import Header from "./components/Layout/Header";
import Footer from "./components/Layout/Footer";
import HomePage from './pages/HomePage';
import BookDetails from './pages/BookDetails';
import Ragistetion from "./pages/Login_ragister/Registration";
import LoginForm from './pages/Login_ragister/login';
import AboutUs from './pages/AboutUs';
import PrivacyPolicy from "./pages/privacy policy";
import TermsAndConditions from "./pages/TermsAndConditions";
import PublisherPage from './pages/publisherList';
import ListBook from './pages/listselectionbook';
import RegisterPublisherPage from './pages/Login_ragister/registerpublisherPage ';
import RegisterBook from './pages/userdeatils';
import BookDetailsPage from './pages/fullpagedetails';
import PublisherDetails from './pages/publisherdetailsbooks ';
import SearchHeaderbook from './pages/searchheaderbook';
import TranslatorPage from './pages/translator';
import NewArrivals  from './pages/newarrivals';
import EnglishSample  from './pages/englishsample';
import FutureArchive from "./pages/FutureArchive";
import SectionDetailPage from "./pages/SectionDetailPage";
import  MonthlyFeature  from './pages/MonthlyFeature';
import Adoption from './pages/Adoption';
import TopicBooks from './pages/TopicBooks';
import MasterTitle from './pages/MasterTitle';

import './index.css';

function App() {
  return (
    <Router>
      <div className="flex flex-col min-h-screen">
      <Header />
      <main className="flex-1 flex flex-col">
      <Routes>
        <Route path="/" element={<HomePage />} />
        <Route path="/Registration" element={<Ragistetion />} />
        <Route path="/login" element={<LoginForm />} />
        <Route path="/listselectionbook" element={<ListBook />} />
        <Route path="/RegisterPublisherPage" element={<RegisterPublisherPage />} />
        <Route path="/book-details/:bookCode" element={<BookDetails />} />
        <Route path="/about-us" element={<AboutUs />} />
        <Route path="/privacy-policy" element={<PrivacyPolicy />} />
        <Route path="/terms-and-conditions" element={<TermsAndConditions />} />
        <Route path="/publisherList" element={<PublisherPage />} />
        <Route path="/userdeatils" element={<RegisterBook />} />
         <Route path="/userdetails" element={<RegisterBook />} />
       <Route path='/BookDetailsPage' element={<BookDetailsPage />} />
       <Route path="/publisher-details/:id" element={<PublisherDetails />} />
       <Route path='/searchheaderbook' element={<SearchHeaderbook/>}/>
       <Route path="/translator" element={<TranslatorPage />} />
        <Route path="/newarrivals" element={<NewArrivals />} />
        <Route path="/englishsample" element={<EnglishSample />} />
           <Route path="/futurearchive" element={<FutureArchive />} />
         <Route path="/section/:id" element={<SectionDetailPage />} />
         <Route path="/monthly-feature" element={<MonthlyFeature />} />
          <Route path="/adoption" element={<Adoption />} />
          <Route path="/topic" element={<TopicBooks />} />
          <Route path="/mastertitle" element={<MasterTitle />} />


      </Routes>
      </main>
      <Footer />
      </div>
    </Router>
  );
}
export default App;