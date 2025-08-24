import { CiSearch } from "react-icons/ci";
import "./index.scss";
import { useState, useEffect, useId } from "react";
import { Link, useNavigate } from "react-router-dom";
import { getAllQuestion, updateSave } from "../../services/quizServices";
import { getCookie } from "../../helpers/cookie.jsx"
import { collection, getDocs, onSnapshot, where, query, updateDoc, doc } from "firebase/firestore";
import { db } from "../../fisebase/config.js";
import { notification } from 'antd';
function Home() {
  const [keyWordSearch, setQuery] = useState("");
  const [questions, setQuestion] = useState([]);
  const [result, setResult] = useState([]);
  const userId = getCookie("id") || ""
  const navigate = useNavigate()
  // antd
  const [api, contextHolder] = notification.useNotification();
  // end antd
  useEffect(() => {
    const q = query(
      collection(db, "questions"),
      where("public", "==", true)
    );
    const unsubscribe = onSnapshot(q, (querySnapshot) => {
      const data = querySnapshot.docs.map(doc => ({
        id: doc.id,
        ...doc.data()
      }));
    setResult(data);
    setQuestion(data);
   });

    return () => unsubscribe();
  }, []);
  useEffect(() => {
    if (keyWordSearch.trim() !== "") {
      setResult(
        questions.filter((item) =>
          item.name.toLowerCase().includes(keyWordSearch.toLowerCase())
        )
      );
    } else {
      setResult(questions);
    }
  }, [keyWordSearch, questions]);

  const handleSave = async (item) => {
    if (userId) {
      const option = [...item.peopleId, userId]
      await updateDoc(doc(db, "questions", item.id), { peopleId: option })
      api.open({
        message: <span style={{ fontWeight: '400' }}>Save Success!</span>,
        description:
          'You have saved the test successfully, you can see it in saved questions',
        duration: 2
      });
    } else {
      navigate("/login")
    }
  }

  return (
    <>
       {contextHolder}
      <div className="main container">
        <div className="main--title">Tìm kiếm bài làm</div>
        <div className="main--search">
          <span>
            {" "}
            <CiSearch />
          </span>
          <input
            type="text"
            placeholder="Sống để làm gì? "
            onChange={(e) => setQuery(e.target.value)}
          />
        </div>
      </div>

      <div className="content container">
        <div className="content--title">Bài làm trắc nghiệm.</div>
        <div className="content--box">
          {result ? (
            result.map((item) => (
              <div className="content--item">
                <div className="content--inf">
                  <h3>{item.name}</h3>
                  <p>{item.description}</p>
                </div>
                <div className="content--button">
                  <div className="content--button--start"><Link to={`/question/${item.id}`}>Bắt đầu làm</Link></div>
                  {item.userID !== userId ? (
                    <div className="content--button--save" onClick={() => handleSave(item)}>Lưu</div>
                  ) : ("")}
                </div>
              </div>
            ))
          ) : (
            <div>Khong có</div>
          )}
        </div>
      </div>
    </>
  );
}
export default Home;
