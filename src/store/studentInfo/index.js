import {defineStore} from "pinia";
import {ref} from "vue";

export const useStuInfo = defineStore('stuInfo', () => {
    const stuInfo = ref({})
    const setStuInfo = (data) => {
        stuInfo.value = data
    }
    return {
        stuInfo,
        setStuInfo
    }
})
