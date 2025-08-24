
import "./index.scss";
import { useEffect, useState } from "react";
import { getCookie } from "../../helpers/cookie";
import { MdDeleteOutline } from "react-icons/md";
import { useNavigate } from "react-router-dom";
import FormattedDate from "./date";
import { collection, deleteDoc, doc, getDocs, onSnapshot, query, where } from "firebase/firestore";
import { db } from "../../fisebase/config";
import { Modal } from 'antd';
import { notification } from 'antd';

function Answer() {
  const [answer, setAnswer] = useState([]);
  const [question, setQuesion] = useState([]);
  const [isReload, setReload] = useState([]);
  const navigate = useNavigate();
  const id = getCookie("id");
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [selectedQuestion, setSelectedQuestion] = useState(null)
  const [api, contextHolder] = notification.useNotification();

  useEffect(() => {
    const queryString = query(collection(db, "answers"), where("useID", "==", id))
    const unSnapShot = onSnapshot(queryString, async (querySnapshot) => {
      const data = querySnapshot.docs.map(doc => ({
        id: doc.id,
        ...doc.data()
      }))
      setAnswer(data);
    })
    return () => unSnapShot()

  }, [isReload]);

  useEffect(() => {
    const fetchApi = async () => {
      const result = await getDocs(collection(db, "questions"))
      const data = result.docs.map(doc => ({
        id: doc.id,
        ...doc.data()
      }))
      setQuesion(data);
    };
    fetchApi();
  }, [answer]);

  const mapNameQuestion = new Map(question.map((item) => [item.id, item.name]));
  const answerEnd = answer.map((item) => {
    return { ...item, name: mapNameQuestion.get(item.questionId) };
  });
  answerEnd.reverse()

  const handleOk = async () => {
    const id = selectedQuestion
    try {
      await deleteDoc(doc(db, "answers", id))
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
  const handleCancel = () => {
    setIsModalOpen(false);
  };

  // const handleClick = async (id) => {
  //   console.log(id)
  //   const confirmDelete = window.confirm("Bạn có muốn xoá không?");
  //   if (confirmDelete) {
  //     try {
  //       await deleteDoc(doc(db, "answers", id))
  //     } catch (error) {
  //       console.error("Lỗi khi xoá:", error);
  //     }
  //   }
  // };
  const handleClick = async (id) => {
    setIsModalOpen(true);
    setSelectedQuestion(id)
  };
  console.log(selectedQuestion)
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
      <div className="answer">
        <table>
          <thead>
            <tr>
              <th>Name</th>
              <th>Time</th>
              <th>Action</th>
              <th>Delete</th>
            </tr>
          </thead>
          <tbody>
            {answerEnd &&
              answerEnd.map((item) => (
                <tr>
                  <td>
                    <div className="answer__name">{item.name}</div>
                  </td>
                  <td>
                    <td>
                      {item.submittedAt && (
                        <FormattedDate date={item.submittedAt} />
                      )}
                    </td>
                  </td>
                  <td>
                    <button onClick={() => navigate(`/answer/${item.id}`)}>
                      view history
                    </button>
                  </td>
                  <td>
                    <div
                      className="answer__icon"
                      onClick={() => handleClick(item.id)}
                    >
                      <MdDeleteOutline />
                    </div>
                  </td>
                </tr>
              ))}
          </tbody>
        </table>
      </div>
    </>
  );
}
export default Answer;
