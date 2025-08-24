import { useEffect, useState } from "react";
import { jsPDF } from "jspdf";
import { getCookie } from "../../helpers/cookie";
import { MdOutlineFileDownload } from "react-icons/md";
import { AiOutlineDelete } from "react-icons/ai";
import { useNavigate } from "react-router-dom";
import "../../fonts/Roboto/Roboto-VariableFont_wdth,wght-normal"
import {
  collection,
  deleteDoc,
  doc,
  getDocs,
  onSnapshot,
  query,
  updateDoc,
  where,
} from "firebase/firestore";
import { db } from "../../fisebase/config";

import { Modal } from 'antd';
import { notification } from 'antd';




function Questionuser() {
  const [questions, setQuestions] = useState([]);
  const id = getCookie("id");
  const navigate = useNavigate();
  const [isReload, setReload] = useState();
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [selectedQuestion, setSelectedQuestion] = useState(null)
  const [api, contextHolder] = notification.useNotification();

  useEffect(() => {
  const q = query(collection(db, "questions"), where("userID", "==", id));
  const unSnapShot = onSnapshot(q, (querySnapshot) => {
    const data = querySnapshot.docs.map(doc => ({
      id: doc.id,
      ...doc.data()
    }));
    setQuestions(data);
  });

  return () => unSnapShot();
}, [id, isReload]);

  const handleCancel = () => {
    setIsModalOpen(false);
  };
  
  const handleOk = async () => {
    const idQuestion = selectedQuestion
    try {
      await deleteDoc(doc(db, "questions", idQuestion));
      api.open({
        message: <span style={{ fontWeight: '400' }}>Save Success!</span>,
        description:
          'You have saved the test successfully, you can see it in saved questions',
        duration: 2
      });
    } catch (error) {
      console.error("Lỗi khi xoá:", error);
    }
    setIsModalOpen(false);
  };
  const handleClick = async (idQuestion) => {
    setIsModalOpen(true);
    setSelectedQuestion(idQuestion)
  };
  const handleChange = async (id, e) => {
    const newStatus = e.target.value === "private" ? false : true;
    await updateDoc(doc(db, "questions", id), { public: newStatus })
  };

  const handleDownLoad = (item) => {
    const choise = window.confirm("Bạn có muốn tải về không?");
    if (!choise) return;
    const doc = new jsPDF();
    doc.setFont("Roboto");
    let y = 30;
    doc.setFontSize(16);
    doc.text("ĐỀ TRẮC NGHIỆM", 105, 20, null, null, "center");
    doc.setFontSize(12);
    doc.line(10, 25, 200, 25);
    const ABCD = { 0: "A", 1: "B", 2: "C", 3: "D" };
    const questions = item?.questions || [];

    questions.forEach((item, index) => {
      if (y > 270) {
        doc.addPage();
        y = 20;
      }
      doc.setFont("Roboto", "bold");

      doc.text(`${index + 1}. ${item.question}`, 10, y);
      y += 7;
      doc.setFont("Roboto", "normal");
      item?.answers.forEach((ans, indexAns) => {
        doc.text(`   ${ABCD[indexAns]}. ${ans}`, 15, y);
        y += 6;
      });
      y += 4;
    });
    doc.save(`${item.name}.pdf`);
  };
  return (
    <>
      <Modal
        title="Are you sure to delete this task?"
        closable={{ 'aria-label': 'Custom Close Button' }}
        open={isModalOpen}
        onOk={handleOk}
        onCancel={handleCancel}
        okButtonProps={{
          style: {
            backgroundColor: '#000',
            color: '#fff',
            border: 'none',
          },
        }}
      >
        <p>If deleted, it cannot be restored.</p>
      </Modal>
       {contextHolder}
      <div className="quest">
        {questions
          ? questions.map((item) => (
            <div className="quest__item">
              <div className="quest__inf">
                <h2 className="quest__name">{item.name}</h2>
                <h3 className="quest__desc">{item.description}</h3>
              </div>
              <div className="quest__public">
                {item.public ? "Public" : "Private"}
              </div>
              <div className="quest__button">
                <div
                  className="quest__start"
                  onClick={() => navigate(`/question/${item.id}`)}
                >
                  Làm bài
                </div>
                <div className="quest__selectPublic">
                  <select
                    name="status"
                    value={item.public ? "public" : "private"}
                    id=""
                    onChange={(e) => handleChange(item.id, e)}
                  >
                    <option value="public">Public</option>
                    <option value="private">Private</option>
                  </select>
                </div>
                <div
                  className="quest__down"
                  onClick={() => handleDownLoad(item, item.name)}
                >
                  <MdOutlineFileDownload />
                </div>
                <div
                  className="quest__delete"
                  onClick={() => handleClick(item.id)}
                >
                  <AiOutlineDelete />
                </div>
              </div>
            </div>
          ))
          : ""}
      </div>
    </>
  );
}
export default Questionuser;
