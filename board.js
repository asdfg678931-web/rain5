// 파이어베이스(Firebase) 호환(Compat) 라이브러리를 사용합니다. (index.html에서 로드)

// ==========================================
// 🚨 파이어베이스 설정 (본인의 설정으로 변경하세요) 🚨
// ==========================================
const firebaseConfig = {
  apiKey: "YOUR_API_KEY",
  authDomain: "YOUR_PROJECT_ID.firebaseapp.com",
  projectId: "YOUR_PROJECT_ID",
  storageBucket: "YOUR_PROJECT_ID.appspot.com",
  messagingSenderId: "YOUR_SENDER_ID",
  appId: "YOUR_APP_ID"
};

// 파이어베이스가 설정되지 않았을 때 로컬 스토리지를 사용하기 위한 플래그
const isFirebaseConfigured = firebaseConfig.apiKey !== "YOUR_API_KEY";

let db;
if (isFirebaseConfigured) {
    try {
        const app = firebase.initializeApp(firebaseConfig);
        db = firebase.firestore();
        console.log("Firebase가 성공적으로 초기화되었습니다.");
    } catch (e) {
        console.error("Firebase 초기화 에러:", e);
    }
} else {
    console.warn("⚠️ Firebase 설정이 입력되지 않았습니다. 임시로 브라우저 로컬 스토리지를 사용하여 게시판을 작동합니다.");
}

// DOM Elements
const boardList = document.getElementById('board-list');
const postCount = document.getElementById('post-count');

// Write Modal Elements
const writeModal = document.getElementById('write-modal');
const btnWrite = document.getElementById('btn-write');
const btnCloseWrite = document.getElementById('close-write');
const btnCancelWrite = document.getElementById('btn-cancel-write');
const btnSubmitPost = document.getElementById('btn-submit-post');

// Delete Modal Elements
const deleteModal = document.getElementById('delete-modal');
const btnCloseDelete = document.getElementById('close-delete');
const btnCancelDelete = document.getElementById('btn-cancel-delete');
const btnConfirmDelete = document.getElementById('btn-confirm-delete');
const deletePostIdInput = document.getElementById('delete-post-id');
const deletePasswordInput = document.getElementById('delete-password');

// --- Event Listeners ---

// Write Modal
btnWrite.addEventListener('click', () => writeModal.classList.add('show'));
btnCloseWrite.addEventListener('click', () => writeModal.classList.remove('show'));
btnCancelWrite.addEventListener('click', () => writeModal.classList.remove('show'));

// Delete Modal
btnCloseDelete.addEventListener('click', () => deleteModal.classList.remove('show'));
btnCancelDelete.addEventListener('click', () => deleteModal.classList.remove('show'));

// Close modals when clicking outside
window.addEventListener('click', (e) => {
    if (e.target === writeModal) writeModal.classList.remove('show');
    if (e.target === deleteModal) deleteModal.classList.remove('show');
});

let unsubscribeSnapshot = null;

// --- 게시글 로드 ---
async function loadPosts() {
    boardList.innerHTML = '<tr><td colspan="5" class="empty-message">게시물을 불러오는 중입니다...</td></tr>';
    
    if (isFirebaseConfigured && db) {
        // 파이어베이스 연동 (실시간 연동으로 개선 - onSnapshot)
        try {
            if (unsubscribeSnapshot) {
                unsubscribeSnapshot(); // 기존 리스너 해제
            }
            unsubscribeSnapshot = db.collection("posts").orderBy("createdAt", "desc")
                .onSnapshot((querySnapshot) => {
                    renderPosts(querySnapshot.docs.map(doc => ({ id: doc.id, ...doc.data() })));
                }, (error) => {
                    console.error("게시물 실시간 로드 에러:", error);
                    boardList.innerHTML = '<tr><td colspan="5" class="empty-message">게시물을 불러오는데 실패했습니다. 권한을 확인하세요.</td></tr>';
                });
        } catch (error) {
            console.error("게시물 로드 에러:", error);
            boardList.innerHTML = '<tr><td colspan="5" class="empty-message">게시물을 불러오는데 실패했습니다.</td></tr>';
        }
    } else {
        // 로컬 스토리지 연동 (테스트용)
        const posts = JSON.parse(localStorage.getItem('robot_posts')) || [];
        // 시간순 정렬 (최신이 위로)
        posts.sort((a, b) => b.createdAt - a.createdAt);
        renderPosts(posts);
    }
}

function renderPosts(posts) {
    postCount.innerText = posts.length;
    boardList.innerHTML = '';

    if (posts.length === 0) {
        boardList.innerHTML = '<tr class="empty-row"><td colspan="5" class="empty-message">등록된 게시물이 없습니다. 첫 번째 글을 남겨보세요!</td></tr>';
        return;
    }

    posts.forEach((post, index) => {
        const tr = document.createElement('tr');
        
        // 날짜 포맷팅
        let dateStr = '';
        if (post.createdAt) {
            const date = post.createdAt.toDate ? post.createdAt.toDate() : new Date(post.createdAt);
            const yyyy = date.getFullYear();
            const mm = String(date.getMonth() + 1).padStart(2, '0');
            const dd = String(date.getDate()).padStart(2, '0');
            dateStr = `${yyyy}-${mm}-${dd}`;
        }

        tr.innerHTML = `
            <td>${posts.length - index}</td>
            <td><a class="post-title-link" onclick="alert('내용: \\n\\n${post.content}')">${escapeHtml(post.title)}</a></td>
            <td>${escapeHtml(post.author)}</td>
            <td>${dateStr}</td>
            <td><button class="btn-delete" onclick="openDeleteModal('${post.id}')">삭제</button></td>
        `;
        boardList.appendChild(tr);
    });
}

// --- 게시글 등록 ---
btnSubmitPost.addEventListener('click', async () => {
    const title = document.getElementById('post-title').value.trim();
    const author = document.getElementById('post-author').value.trim();
    const password = document.getElementById('post-password').value.trim();
    const content = document.getElementById('post-content').value.trim();

    if (!title || !author || !password || !content) {
        alert("모든 항목을 입력해주세요.");
        return;
    }

    btnSubmitPost.disabled = true;
    btnSubmitPost.innerText = "등록 중...";

    if (isFirebaseConfigured && db) {
        // 파이어베이스에 저장
        try {
            // await db.collection("posts").add(...)
            // onSnapshot이 활성화되어 있으므로 다시 loadPosts()를 명시적으로 호출할 필요가 없습니다.
            await db.collection("posts").add({
                title: title,
                author: author,
                password: password, // 주의: 실제 프로덕션에서는 비밀번호를 해시 암호화하여 저장해야 합니다!
                content: content,
                createdAt: firebase.firestore.FieldValue.serverTimestamp()
            });
            
            alert("게시글이 성공적으로 등록되었습니다.");
            closeAndClearWriteModal();
            // loadPosts(); // 실시간 업데이트 되므로 생략

        } catch (error) {
            console.error("게시물 추가 에러:", error);
            alert("게시물을 추가하는 중 오류가 발생했습니다.");
        }
    } else {
        // 로컬 스토리지에 저장 (테스트용)
        const posts = JSON.parse(localStorage.getItem('robot_posts')) || [];
        posts.push({
            id: 'post_' + new Date().getTime(),
            title,
            author,
            password,
            content,
            createdAt: new Date().getTime()
        });
        localStorage.setItem('robot_posts', JSON.stringify(posts));
        
        alert("게시글이 성공적으로 등록되었습니다. (로컬 스토리지 사용)");
        closeAndClearWriteModal();
        loadPosts();
    }

    btnSubmitPost.disabled = false;
    btnSubmitPost.innerText = "등록하기";
});

function closeAndClearWriteModal() {
    document.getElementById('post-title').value = '';
    document.getElementById('post-author').value = '';
    document.getElementById('post-password').value = '';
    document.getElementById('post-content').value = '';
    writeModal.classList.remove('show');
}

// --- 게시글 삭제 ---
window.openDeleteModal = function(id) {
    deletePostIdInput.value = id;
    deletePasswordInput.value = '';
    deleteModal.classList.add('show');
};

btnConfirmDelete.addEventListener('click', async () => {
    const id = deletePostIdInput.value;
    const password = deletePasswordInput.value;

    if (!password) {
        alert("비밀번호를 입력해주세요.");
        return;
    }

    btnConfirmDelete.disabled = true;
    btnConfirmDelete.innerText = "확인 중...";

    if (isFirebaseConfigured && db) {
        // 파이어베이스 연동 삭제
        try {
            const postRef = db.collection("posts").doc(id);
            const postSnap = await postRef.get();
            
            if (postSnap.exists) {
                const postData = postSnap.data();
                if (postData.password === password) {
                    await postRef.delete();
                    alert("게시글이 성공적으로 삭제되었습니다.");
                    deleteModal.classList.remove('show');
                    // loadPosts(); // onSnapshot으로 인해 자동 갱신됨

                } else {
                    alert("비밀번호가 일치하지 않습니다.");
                }
            } else {
                alert("게시글을 찾을 수 없습니다.");
            }
        } catch (error) {
            console.error("게시물 삭제 에러:", error);
            alert("게시물 삭제 중 오류가 발생했습니다.");
        }
    } else {
        // 로컬 스토리지 연동 삭제 (테스트용)
        let posts = JSON.parse(localStorage.getItem('robot_posts')) || [];
        const postIndex = posts.findIndex(p => p.id === id);
        
        if (postIndex !== -1) {
            if (posts[postIndex].password === password) {
                posts.splice(postIndex, 1);
                localStorage.setItem('robot_posts', JSON.stringify(posts));
                alert("게시글이 성공적으로 삭제되었습니다.");
                deleteModal.classList.remove('show');
                loadPosts();
            } else {
                alert("비밀번호가 일치하지 않습니다.");
            }
        } else {
            alert("게시글을 찾을 수 없습니다.");
        }
    }

    btnConfirmDelete.disabled = false;
    btnConfirmDelete.innerText = "삭제하기";
});

// Utility: XSS 방지
function escapeHtml(unsafe) {
    return unsafe
         .replace(/&/g, "&amp;")
         .replace(/</g, "&lt;")
         .replace(/>/g, "&gt;")
         .replace(/"/g, "&quot;")
         .replace(/'/g, "&#039;");
}

// 초기 로드
document.addEventListener('DOMContentLoaded', () => {
    loadPosts();
});
