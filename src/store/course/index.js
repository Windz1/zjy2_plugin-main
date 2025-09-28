import {defineStore} from "pinia";
import {ref} from "vue";


export const useCourseStore = defineStore('course', () => {
    const courseList = ref([])
    const currentCourseInfo = ref(null)

    return {
        courseList,
        currentCourseInfo
    }
})
