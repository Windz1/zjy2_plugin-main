import {defineStore} from "pinia";
import {ref} from "vue";

export const useNavBarStore = defineStore('navbar', () => {
    const toggleMinimize = ref(false)
    const currentCourseInfo = ref(null)

    return {
        toggleMinimize
    }
})
