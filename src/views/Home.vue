<script setup>
import {onMounted, reactive, ref} from "vue";
import axios from "@/http/axios.js";
import {Refresh} from "@element-plus/icons-vue";
import {useCourseStore} from "@/store/course/index.js";
import CryptoJS from 'crypto-js';
import {ElMessage} from "element-plus";


const emit = defineEmits(["toggleLoading"]);
const courseStore = useCourseStore() // 课程pinia信息
const selectedCourseId = ref(null); // 用于跟踪当前选中的课程 ID


/* ------------------课程列表部分------------------ */
const courseList = ref([]); // 课程列表
const getMyCourseList = () => {
  // 通知父组件显示加载动画
  emit("toggle-loading", true);

  refreshCourse()
  axios.get("/spoc/courseInfoStudent/myCourseList?pageNum=1&pageSize=50&isCriteria=1", {
    pageNum: 1,
    pageSize: 50,
  }).then((res) => {
    courseList.value = res.rows;
    courseStore.courseList = res.rows;
  }).finally(() => {
    // 通知父组件隐藏加载动画
    emit("toggle-loading", false);
  });
};

/* ------------------当前课程部分------------------ */
const currentSelectedCourseInfo = ref(null)
const currentCourseInfo = ref(null)
const currentCourseTaskList = reactive([])
const getCourseInfo = async (courseId, courseInfoId, classId) => {
  emit("toggleLoading", true);

  /* 获取课程信息 */
  await axios.get('/spoc/courseInfo/stuCourseInfo', {
    params: {
      classId: classId,
      courseInfoId: courseInfoId
    }
  }).then(res => {
    currentCourseInfo.value = res.data
  })

  /* 获取课程任务列表信息 */
  await getCourseTasks(courseId, courseInfoId, 0, 1, classId).then(res => {
    res.forEach(item => {
      currentCourseTaskList.push(item)
    })
  })

  // console.log(currentCourseTaskList)
  emit("toggleLoading", false);
}


/**
 * 选择课程时的处理函数
 * @param {Object} course - 被选择的课程对象
 */
const selectCourse = (course) => {
  refreshCourse()
  // console.log(course)
  selectedCourseId.value = course.courseId; // 设置选中状态
  currentSelectedCourseInfo.value = course;
  getCourseInfo(course.courseId, course.courseInfoId, course.classId);
};

/* ------------------切换窗口大小------------------ */
const toggleSize = () => {
  let box = document.querySelector('.courseCards')

}

/* ------------------清空课程信息------------------ */
const refreshCourse = () => {
  currentCourseTaskList.length = 0;
  currentCourseInfo.value = null
  currentSelectedCourseInfo.value = null
}

/* ------------------刷课列表和刷课方法------------------ */
const preTaskList = reactive([])

/**
 * 开始刷课函数
 * 1. 获取所有任务
 * 2. 判断所有任务类型
 * 3. 根据不同任务类型执行不同类型请求
 */
const startStudy = async () => {
  emit("toggleLoading", true);
  // console.log("开始刷课")
  ElMessage.success("开始刷课");

  // 存储最终要执行的任务列表
  const finalTaskList = []
  // 文件类型列表
  const fileTypeList = []

  // 递归获取任务
  const getTasksRecursively = async (parentId, level) => {
    const courseTaskList = await getCourseTasks(
        currentSelectedCourseInfo.value.courseId,
        currentSelectedCourseInfo.value.courseInfoId,
        parentId,
        level,
        currentSelectedCourseInfo.value.classId
    )

    // 遍历任务列表
    for (const task of courseTaskList) {
      if (task.fileType === '文件夹' && task.children && task.children.length > 0) {
        // 如果是文件夹并且有子任务，递归处理子任务
        for (const childTask of task.children) {
          await processTask(childTask, level + 1)
        }
      } else {
        await processTask(task, level)
      }
    }
  }

  // 处理单个任务或节点
  const processTask = async (task, level) => {
    if (task.fileType !== '父节点' && task.fileType !== '子节点' && task.fileType !== '文件夹') {
      // 如果是可执行的最终任务，加入到最终任务列表
      finalTaskList.push({
        ...task,
        level
      })
    } else {
      // 如果是父节点、子节点或者文件夹，继续递归获取子任务
      await getTasksRecursively(task.id, level + 1)
    }
  }

  // 从第一级开始递归获取
  await getTasksRecursively(0, 1)

  console.log("最终要执行的任务列表:", finalTaskList)
  // 在fileTypeList中遍历，把没加过的类型加进去
  finalTaskList.forEach(item => {
    if (!fileTypeList.includes(item.fileType)) {
      fileTypeList.push(item.fileType)
      // console.log("文件类型列表:", fileTypeList);
    }
  })

  // 3. 开始刷课
  // 3.1 判断任务类型
  for (const task of finalTaskList) {
    try {
      const res = await getStudyCellInfo(task.id, currentCourseInfo.value.classId);
      // console.log(res);


      // 3.2 根据不同任务类型执行不同类型请求
      // 3.2.1 首先判断是否是第一次点击
      // 如果是，则需要先获取totalNum
      if (res.data.studentStudyRecord == null || res.data.studentStudyRecord == "" || !res.data.studentStudyRecord || res.data.studentStudyRecord.totalNum == 1) {
        // console.log(res.data.name + "还未点击");


        // 3.2.2 如果未点击，则需要先获取totalNum
        // 判断任务类型
        if (task.fileType == "doc" || task.fileType == "ppt" || task.fileType == "pdf" || task.fileType == "video" || task.fileType == "audio" || task.fileType == "txt" || task.fileType == "img" ) {
          // 获取totalNum
          try {
            if (task.fileType == "audio" || task.fileType == "img") {
              // 构建加密数据
              let preData = {
                courseInfoId: task.courseInfoId,
                classId: currentSelectedCourseInfo.value.classId,
                sourceId: task.id,
                studyTime: 1,
                totalNum: 1,
                actualNum: 1,
                lastNum: 1
              }
              console.log("第一次刷" + "类型:", task.fileType, "preData:", preData);

              // 刷课
              const studyRes = await axios.post('/spoc/studyRecord/update', {
                "param": encodeURIComponent(encryptData(getCookie('Token'), preData))
              });
              // 因为音频有问题，所以需要刷两遍，又要放到finalTaskList中
              finalTaskList.push(task)
              // console.log("刷课结果:", studyRes);

              ElMessage.success(task.name + " 刷课成功");
            } else {
              const fileRes = await axios.post('https://upload.icve.com.cn/' + JSON.parse(res.data.fileUrl).url + '/status');
              if (fileRes.args.page_count) {
                task.totalNum = fileRes.args.page_count || 1;
                console.log(res.data.name + "获取totalNum成功:", task.totalNum);
              } else if (fileRes.args.duration) {
                // 视频类型，要转换时间格式
                const duration = fileRes.args.duration.split(":"); // 拆分成 ["00", "03", "05.1670000"]

                // 提取小时、分钟、秒并转换成数字
                const hours = parseInt(duration[0], 10); // 小时
                const minutes = parseInt(duration[1], 10); // 分钟
                const seconds = parseInt(duration[2].split(".")[0], 10); // 去掉毫秒部分，仅保留整数秒

                // 计算总秒数
                task.totalNum = hours * 3600 + minutes * 60 + seconds;
              } else {
                task.totalNum = 1;
              }
            }

            // console.log(task.fileType + "类型");
            // console.log(res.data.name + "获取totalNum成功:", task.totalNum);

            // 构建加密数据
            let preData = {
              courseInfoId: task.courseInfoId,
              classId: currentSelectedCourseInfo.value.classId,
              sourceId: task.id,
              studyTime: task.fileType === "video" ? task.totalNum : task.totalNum * (Math.floor(Math.random() * 3) + 3),
              totalNum: task.totalNum,
              actualNum: task.totalNum,
              lastNum: task.totalNum
            }
            // console.log("第一次刷" + "类型:", task.fileType, "preData:", preData);


            // 刷课
            const studyRes = await axios.post('/spoc/studyRecord/update', {
              "param": encodeURIComponent(encryptData(getCookie('Token'), preData))
            });
            // console.log("刷课结果:", studyRes);

            ElMessage.success(task.name + " 刷课成功");
          } catch (error) {
            // console.error("刷课过程出错:", error);
            ElMessage.error(task.name + " 刷课失败");
          }
        }
      } else {
        // console.log(res.data.name + "已点开过，二次检查");
        // console.log(res.data);

        if (res.data.fileType == "doc" || res.data.fileType == "ppt" || res.data.fileType == "pdf" || res.data.fileType == "video" || res.data.fileType == "audio" || res.data.fileType == "txt") {
          // 获取totalNum
          try {
            let a = res.data.studentStudyRecord
            // console.log(a)
            let totalNum = a.totalNum
            let actualNum = a.totalNum
            let speed = a.speed
            let studyTime = a.totalNum - a.actualNum - 1
            let courseInfoId = a.courseInfoId
            let sourceId = a.sourceId

            // 判断是否应当二次刷课以及刷多少
            // console.log("speed:", speed);

            if (!(Math.floor(speed) > 95)) {
              // 应当二次刷课
              // 构建加密数据
              let preData = {
                courseInfoId: courseInfoId,
                classId: currentSelectedCourseInfo.value.classId,
                sourceId: sourceId,
                studyTime: task.fileType === "video" ? studyTime : studyTime * (Math.floor(Math.random() * 3) + 3),
                totalNum: totalNum,
                actualNum: actualNum,
                lastNum: actualNum
              }
              // console.log("二次检查"+"类型:", task.fileType, "preData:", preData);


              // 刷课
              const studyRes = await axios.post('/spoc/studyRecord/update', {
                "param": encodeURIComponent(encryptData(getCookie('Token'), preData))
              });
              // console.log("二次刷课结果:", studyRes);

              ElMessage.success(task.name + " 二次刷课成功");
            } else {
              ElMessage.warning(task.name + " 无需二次刷课");
            }
          } catch (error) {
            // console.error("刷课过程出错:", error);
            ElMessage.error(task.name + " 二次刷课失败");
          }
        }
      }
    } catch (error) {
      // console.error("获取学习信息失败:", error);
      ElMessage.error(task.name + "获取信息失败");
    }
  }

  ElMessage.success("结束刷课");
  emit("toggleLoading", false);
}

/**
 * 获取cookie
 * @param {string} name
 * @returns {string}
 */
function getCookie(name) {
  const cookieStr = document.cookie; // 获取所有 Cookie
  const cookies = cookieStr.split("; "); // 按键值对分割
  for (const cookie of cookies) {
    const [key, value] = cookie.split("="); // 按等号分割键和值
    if (key === name) {
      return value; // 找到对应的键，返回值
    }
  }
  return null; // 没找到返回 null
}


/**
 * 加密数据
 * @param {string} t
 * @param {object} data
 * @returns {string}
 */
function encryptData(t, data) {
  // 使用 t 生成 MD5 并截取前 16 字符（小写）
  const r = CryptoJS.MD5(t).toString(CryptoJS.enc.Hex).toLowerCase().substring(0, 16);

  // 将数据转换为 JSON 字符串并加密
  const encrypted = CryptoJS.AES.encrypt(
      CryptoJS.enc.Utf8.parse(JSON.stringify(data)), // 数据
      CryptoJS.enc.Utf8.parse(r), // 密钥
      {
        mode: CryptoJS.mode.ECB, // ECB 模式
        padding: CryptoJS.pad.Pkcs7 // PKCS7 填充
      }
  ).toString();

  return encrypted;
}


/* ------------------和任务相关的工具函数------------------ */
/**
 * 获取课程任务
 * @param courseId
 * @param courseInfoId
 * @param parentId
 * @param level
 * @param classId
 * @returns {Promise<axios.AxiosResponse<any>>}
 */
const getCourseTasks = (courseId, courseInfoId, parentId, level, classId) => {
  return axios.get("/spoc/courseDesign/study/record", {
    params: {
      courseId: courseId,
      courseInfoId: courseInfoId,
      parentId: parentId,
      level: level,
      classId: classId
    }
  })
}
/**
 * 获取任务信息
 * @param courseId
 * @param classId
 */
const getStudyCellInfo = (courseId, classId) => {
  return axios.get('/spoc/courseDesign/getStudyCellInfo', {
    params: {
      id: courseId,
      classId: classId
    }
  })
}


onMounted(() => {
  getMyCourseList();
});
</script>

<template>
  <div class="content">
    <el-button :icon="Refresh" class="refreshButton" size="large" @click="getMyCourseList">刷新</el-button>
    <el-button :icon="Refresh" class="executeButton" size="large" @click="startStudy">刷课</el-button>
    <div class="courseCards">
      <div v-for="course in courseList" :key="course.id"
           :class="{ selected: selectedCourseId === course.id }"
           class="courseCard"
           @click="selectCourse(course)">
        <div class="info">
          <div class="courseNameFont">{{ course.courseName }}</div>
          <div class="presidingTeacherFont">{{ course.presidingTeacher }}</div>
        </div>
      </div>
    </div>
    <div class="courseInfo">
      <el-empty v-if="!currentCourseInfo" description="请选择课程"/>
      <div v-else class="courseDetail">
        <div class="courseDesp">
          <div class="title">{{ currentCourseInfo.courseName }}</div>
          <div class="teacher">{{ currentCourseInfo.mainTeacherName }}</div>
          <div class="studyTime">{{ currentCourseInfo.studyTime }}</div>
          <el-tag class="studySpeed" size="large" type="warning">{{ currentCourseInfo.studySpeed }}%</el-tag>
        </div>
        <el-divider class="divider"/>
        <div class="courseTaskList">
          <div v-for="task in currentCourseTaskList" :key="task.id" class="taskCard">
            <div class="taskName">
              {{ task.name }}
            </div>
            <div class="taskSpeed">
              <el-progress :percentage="task.speed"/>
            </div>
            <div class="taskSelect">
              <input type="checkbox">
              <!--              <el-select></el-select>-->
            </div>
          </div>
        </div>
      </div>
    </div>
  </div>
</template>

<style lang="scss" scoped>
.content {
  display: flex;
  flex-direction: row;
  position: relative;
  height: 100%;
  overflow: hidden;


  .refreshButton {
    position: absolute;
    right: 7px;
    bottom: 50px;
    z-index: 999;
    border-radius: 10px;
    border: 0;
    background-color: #ffffff;
  }
  .executeButton {
    position: absolute;
    right: 7px;
    bottom: 0;
    z-index: 999;
    border-radius: 10px;
    border: 0;
    background-color: #c4ffc9;
  }

  .courseCards {
    flex: 1;
    align-items: center;
    //padding-right: 5px;
    max-height: 100%;

    max-width: 34%;
    overflow-y: scroll;
    background-color: #ffffff;
    border-radius: 25px 0 0 25px;
    scrollbar-width: none;
    border-top: 10px solid #ffffff;;
    border-bottom: 10px solid #ffffff;;
    box-sizing: border-box;



    .courseCard {

      min-height: 50px;
      border-radius: 15px;
      //border: 1px solid black;
      //margin-bottom: 20px;
      margin: 0 0 10px 10px;
      box-sizing: border-box;
      padding:10px;
      display: flex;
      align-items: center;
      transition: transform 0.3s ease, box-shadow 0.3s ease; /* 平滑过渡效果 */
      cursor: pointer; /* 鼠标悬停时显示指针 */
      background-color: #f5f5f7;
      width: 208px;
    }

    /* 悬停效果 */
    .courseCard:hover {
      //transform: scale(1.05);
      box-shadow: 0 4px 8px rgba(0, 0, 0, 0.2);
    }

    /* 选中效果 */
    .courseCard.selected {
      background-color: #dee6e7; /* 选中时的背景颜色 */
      box-shadow: 0 4px 8px rgba(0, 0, 0, 0.3);
    }

  }

  .courseInfo {
    box-sizing: border-box;
    //margin-left: 5px;
    //margin-left: 10px;
    flex: 1;
    min-height: 100%;
    max-height: 100%;
    max-width: 48%;
    width: 100%;
    overflow-y: auto;
    overflow-x: hidden;
    //border: 1px solid;
    //border-radius: 12px;
    border-radius: 0 25px 25px 0;
    background-color: #ffffff;
    scrollbar-width: none;
    border-left: 1px solid #dcdfe6;
    border-top: 10px solid #ffffff;;
    border-bottom: 10px solid #ffffff;;



    .courseDetail {
      position: relative;
      //background: #f1f1f1;
      width: 100%;
      height: 100%;

      .courseDesp {
        width: 80%;
        display: flex;
        flex-direction: column;
        box-sizing: border-box;
        padding-left: 10px;
        //padding-top: 10px;

        .title {
          font-weight: bold;
          font-size: 19px;
        }

        .studySpeed {
          position: absolute;
          right: 10px;
          //top: 10px;
          border-radius: 5px 25px 5px 5px;
          width: 70px;
          height: 40px;
          font-size: 20px;
        }
      }

      .divider {
        margin: 5px 0;
      }

      .courseTaskList {
        padding: 10px;

        .taskCard {
          //border: 1px dashed black;
          border-radius: 15px;
          padding: 5px;
          margin-bottom: 10px;
          display: flex;
          align-items: center;
          background-color: rgb(245, 245, 247);

          .taskName {
            font-size: 15px;
            flex: 4;
          }

          .taskSpeed {
            flex: 4;
          }

          .taskSelect {
            flex: 1;
          }
        }
      }
    }

  }
}

.courseNameFont {
  color: rgb(29, 29, 31);
  font-size: 16px;
}

.presidingTeacherFont {
  color: rgb(92, 43, 230);
  font-size: 12px;
}

//.teacher{
//  color: rgb(92, 43, 230);
//}
//
//.studyTime{
//  color: rgb(143, 100, 255);
//}
.courseCards::-webkit-scrollbar {
  width: 0;
}

.courseInfo::-webkit-scrollbar {
  width: 0;
}
</style>
