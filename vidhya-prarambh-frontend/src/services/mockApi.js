// src/services/mockApi.js

// This is fake data that looks exactly like our real database data.
let mockUsers = [
    { id: 1, name: "Demo Teacher", email: "teacher@demo.com", password_hash: "hashed_pw", role: "teacher" },
    { id: 2, name: "Demo Parent", email: "parent@demo.com", password_hash: "hashed_pw", role: "parent" },
];
let mockStudents = [
    { id: 1, name: "Gourav", age: 12, age_group: "8-12", teacher_id: 1, parent_email: "parent@demo.com" },
    { id: 2, name: "Priya Sharma", age: 7, age_group: "4-7", teacher_id: 1, parent_email: null },
];
let mockObservations = [];
let nextStudentId = 3;

// This function pretends to be an API call.
const mockPost = (path, data) => {
    return new Promise((resolve, reject) => {
        setTimeout(() => { // Simulate a network delay
            console.log(`MOCK POST: ${path}`, data);

            if (path.includes('/auth/login')) {
                const user = mockUsers.find(u => u.email === data.email);
                if (user) {
                    resolve({ data: { access_token: "fake-jwt-token", role: user.role, user_id: user.id } });
                } else {
                    reject({ response: { status: 401, data: { detail: "Incorrect email or password." } } });
                }
                return;
            }

            if (path.includes('/students')) {
                const newStudent = { ...data, id: nextStudentId++, teacher_id: 1 };
                mockStudents.push(newStudent);
                resolve({ data: newStudent });
                return;
            }

            if (path.includes('/observations')) {
                const newObs = { ...data, id: mockObservations.length + 1, date: new Date().toISOString().split('T')[0], teacher_id: 1 };
                mockObservations.push(newObs);
                resolve({ data: newObs });
                return;
            }

            if (path.includes('/analysis/auto')) {
                const fakeAnalysis = {
                    risk_level: "medium",
                    risk_score: 0.65,
                    key_indicators: ["Easily distracted by peers or surroundings", "Struggled to sound out or decode words"],
                    explanation: "The observed behaviors suggest challenges with sustained attention and decoding skills. This pattern is consistent with early signs of a potential learning difficulty that warrants closer monitoring.",
                    teacher_recommendations: ["Implement a visual timer for tasks.", "Use multi-sensory phonics activities."],
                    parent_recommendations: ["Establish a consistent, quiet homework routine.", "Read aloud together for 15 minutes daily."],
                    next_steps: ["Implement classroom strategies for 2 weeks.", "Schedule a follow-up parent-teacher meeting."]
                };
                resolve({ data: fakeAnalysis });
                return;
            }

             if (path.includes('/parent-routines')) {
                resolve({ data: { ...data, id: 1, parent_id: 2, date: new Date().toISOString().split('T')[0] } });
                return;
            }

            reject({ response: { status: 404, data: { detail: "Not Found" } } });
        }, 800);
    });
};

const mockGet = (path) => {
     return new Promise((resolve, reject) => {
        setTimeout(() => {
            console.log(`MOCK GET: ${path}`);
            if (path.includes('/students')) {
                resolve({ data: mockStudents });
                return;
            }
            if (path.includes('/observations/student')) {
                const studentId = parseInt(path.split('/').pop());
                const obsForStudent = mockObservations.filter(o => o.student_id === studentId);
                resolve({ data: obsForStudent });
                return;
            }
            resolve({ data: [] });
        }, 500);
    });
};

// We create a fake 'api' object that has the same functions (post, get) as Axios.
export default {
    post: mockPost,
    get: mockGet,
};