import { useEffect, useMemo, useRef, useState } from 'react'
import type { ChangeEvent, Dispatch, FormEvent, SetStateAction } from 'react'
import {
  ArrowRight, ArrowUpRight, Bell, Battery, BatteryCharging, Check, CheckCircle2,
  ChevronDown, ChevronRight, CircleHelp, Globe2, Hand, Home, Info,
  Languages, Menu, Moon, Play, Settings, ShieldCheck, Sparkles, Sun, UserRound,
  Wifi, WifiOff, MonitorPlay, Video,
  Stethoscope, Code2, LockKeyhole, LogOut, MessageCircle,
  Eye, EyeOff, Mail, ArrowLeft, Camera, Upload, Trash2, X, KeyRound,
  HeartPulse, FileText, Shield, Star, Smartphone,
} from 'lucide-react'
import { AnimatePresence, motion, useReducedMotion } from 'framer-motion'
import SpecialistPortal from './SpecialistPortal'
import SupportCenter from './SupportCenter'

type Language = 'en' | 'ar'
type Page = 'dashboard' | 'learning' | 'specialist' | 'support' | 'profile' | 'settings'
type UserRole = 'patient' | 'doctor' | 'developer'
type AuthSession = { userId: string; role: UserRole; name: string; email: string; phone?: string; preferredHand?: 'right' | 'left' }
type AppNotification = { id: string; type: string; ticketId: string | null; subject: string; actorRole: UserRole | ''; createdAt: string; readAt: string | null }
type Profile = { fullName: string; email: string; phone: string; preferredHand: string; language: Language }
type PatientProfileData = {
  dateOfBirth: string; preferredLanguage: Language; amputationCause: string; amputationDate: string;
  affectedHand: '' | 'right' | 'left' | 'both'; amputationLevel: string; medicalNotes: string;
  deviceName: string; deviceModel: string; deviceSerialNumber: string; deviceAssignmentDate: string;
  deviceStatus: 'active' | 'maintenance' | 'inactive'; assignedDoctorId: string;
  preferredContactMethod: 'email' | 'phone' | 'whatsapp'; emergencyContactName: string;
  emergencyContactPhone: string; emergencyContactRelationship: string; followUpNotes: string;
  consents: { doctorAccess: boolean; developerAccess: boolean; medicalDataConsent: boolean; usageDataConsent: boolean };
}
type ActivityHistoryItem = { id: string; actionKey: string; actorRole: UserRole; createdAt: string }
type PatientDocument = { id: string; documentType: string; fileName: string; mimeType: string; byteSize: number; createdAt: string }
type DoctorOption = { id: string; name: string }
type PatientFeedback = { id: string; rating: number; comment: string; createdAt: string }
const emptyPatientProfileData: PatientProfileData = {
  dateOfBirth: '', preferredLanguage: 'en', amputationCause: '', amputationDate: '', affectedHand: '',
  amputationLevel: '', medicalNotes: '', deviceName: '', deviceModel: '', deviceSerialNumber: '',
  deviceAssignmentDate: '', deviceStatus: 'inactive', assignedDoctorId: '', preferredContactMethod: 'email',
  emergencyContactName: '', emergencyContactPhone: '', emergencyContactRelationship: '', followUpNotes: '',
  consents: { doctorAccess: false, developerAccess: false, medicalDataConsent: false, usageDataConsent: false },
}
type AuthProviders = { google: boolean; passwordReset: boolean }
type BatteryState = { level: number; charging: boolean; source: 'demo' | 'device' }

const dictionary: Record<Language, Record<string, string>> = {
  en: {
    dashboard: 'Dashboard', learning: 'How to Use', specialist: 'Specialist Portal', supportCenter: 'Support & Communication', profile: 'My Profile', settings: 'Settings',
    welcome: 'Welcome to NEUROGRIP', subtitle: 'Your smart prosthetic hand companion — here to help you learn, practice, and feel confident.',
    watchDemo: 'Open How to Use', device: 'Hand connection', connected: 'Connected', notConnected: 'Not connected', connectionPending: 'Waiting for device status',
    batteryTitle: 'Hand battery', batteryDemo: 'Example reading', batteryLive: 'From connected hand', batteryGood: 'Battery level is healthy', batteryLow: 'Low battery — please recharge', charging: 'Charging', notCharging: 'Not charging', adjustBattery: 'Change example level', batteryDemoNotice: 'This is an example only, not the real battery level of your hand.', batteryLiveNotice: 'This reading comes from your connected hand.', batteryDetails: 'Battery details',
    connectHint: 'No connection signal has been received. Connect the device bridge or contact your support team.',
    connectedHint: 'A connection signal was received from the device bridge.',
    pendingHint: 'Connection status will appear after the device bridge sends telemetry.',
    learnHow: 'Contact support', manageDevice: 'Manage device', addDeviceDetails: 'Add device details',
    devicePending: 'Not assigned yet.', deviceLoading: 'Loading device details…',
    deviceProfileHint: 'Add the serial number confirmed by your support team.',
    deviceIncomplete: 'Assignment details incomplete.',
    assignedDevice: 'Assigned prosthetic', noAssignedDevice: 'Not assigned yet.', assignedDoctor: 'Assigned clinician', noAssignedDoctor: 'Not assigned', activeDevice: 'Active', maintenanceDevice: 'Maintenance', inactiveDevice: 'Inactive', deviceDetails: 'Device details',
    dashboardEyebrow: 'YOUR PATIENT SPACE', welcomeBack: 'Welcome back', dashboardIntro: 'Your hand, helpful guidance, and support — all in one place.', careReminder: 'Use during supervised sessions',
    dashboardHeroTitle: 'Get to know your NeuroGrip hand', dashboardHeroDesc: 'Start with the short walkthrough, then explore the basic movements and practice safely with your care team.', quickAccess: 'Quick access', quickAccessDesc: 'The things you may need most, just one click away.', howToUseCard: 'How to Use', howToUseCardDesc: 'Watch the walkthrough and learn the basics of your hand.', supportCard: 'Contact support', supportCardDesc: 'Reach your care team whenever you need guidance.', profileCard: 'My profile', profileCardDesc: 'Review your details and preferred hand.', sessionPrep: 'Before your practice session', sessionPrepDesc: 'A few simple checks can help make supervised practice more comfortable.', prepComfortTitle: 'Check comfort', prepComfortDesc: 'Make sure the hand feels comfortable. Tell your care team if something feels wrong.', prepSpaceTitle: 'Prepare your space', prepSpaceDesc: 'Sit at a stable table and use only light, safe objects approved for practice.', prepGuidanceTitle: 'Follow your plan', prepGuidanceDesc: 'Practice with your care team. Stop if you feel pain or notice an unexpected movement.', movementExamples: 'Basic hand movements', movementExamplesDesc: 'The current prototype demonstrates two simple movements.', movementNote: 'These are movement examples only. They do not send live commands to your hand.',
    startPracticing: 'Explore movements', viewAll: 'View all', helpful: 'A little guidance goes a long way',
    helpfulDesc: 'Start with the basics, then move at your own pace. You can revisit any lesson whenever you need it.',
noMedicalAdvice: 'NeuroGrip is a prototype. Use it only during supervised sessions and follow your clinician or project team’s instructions. Stop if you feel pain, discomfort, or unexpected movement.',
    learningTitle: 'How to Use', learningDesc: 'Follow this short walkthrough to get familiar with your NeuroGrip hand, understand its basic movements, and practice safely with your care team.',
    featuredVideo: 'Using Your NeuroGrip Hand', videoIncluded: 'How-to video',
    videoFixedHint: 'Watch the demonstration, then follow your clinician’s instructions. Practice only during supervised sessions.',
    videoMissing: 'The how-to video is not available right now. Please try again later or contact the support team.',
    practiceTitle: 'Practice everyday activities', practiceDesc: 'Build familiarity with practical tasks, one small step at a time. Choose an activity that is approved for your prosthesis.',
    practiceGuideTitle: 'A simple way to practice', practiceGuideDesc: 'Choose one everyday activity, follow its steps with a light safe object, then record how the attempt went.',
    practiceStepOneTitle: 'Choose an activity', practiceStepOneDesc: 'Start with one task that matters to you and feels manageable.',
    practiceStepTwoTitle: 'Follow the steps', practiceStepTwoDesc: 'Use a stable surface and a light, non-breakable object.',
    practiceStepThreeTitle: 'Record your attempt', practiceStepThreeDesc: 'Choose whether you did it independently, with help, or want to try again later.',
    dailyLifeTitle: 'Small practice for everyday independence', dailyLifeDesc: 'These guided activities are starting points. Your prosthesis may support different tasks depending on its design, fit, and settings.',
    chooseActivity: 'Choose a daily activity', chooseActivityDesc: 'Select a task to see the setup, steps, and a simple way to track your attempt.',
    taskCup: 'Hold a cup', taskCupDesc: 'Practice a steady, comfortable grasp with a light cup.', taskCupGoal: 'Pick up a light empty cup from a stable surface, hold it briefly, then place it down.', taskCupEquipment: 'Use an empty plastic or other unbreakable cup. Keep it away from the edge of the table.', taskCupStep1: 'Place the empty cup on a steady, non-slip surface within easy reach.', taskCupStep2: 'Position the prosthetic hand around the cup using the grip taught by your device team.', taskCupStep3: 'Close the hand only as much as needed, lift the cup slightly, then set it down slowly.',
    taskSpoon: 'Hold a spoon', taskSpoonDesc: 'Get used to holding a light utensil handle.', taskSpoonGoal: 'Practice holding an empty spoon and keeping it steady above the table.', taskSpoonEquipment: 'Start with an empty, lightweight spoon. An approved built-up handle may make it easier.', taskSpoonStep1: 'Place the spoon on the table with its handle pointing toward you.', taskSpoonStep2: 'Use the grip or adaptive utensil setup recommended for your prosthesis.', taskSpoonStep3: 'Lift the spoon just above the table, pause, and return it gently.',
    taskPhone: 'Hold a phone', taskPhoneDesc: 'Practice a light grasp on a familiar everyday object.', taskPhoneGoal: 'Pick up a phone or phone-sized practice object and hold it securely over the table.', taskPhoneEquipment: 'Use a spare phone, a protective case, or a similarly sized lightweight object while learning.', taskPhoneStep1: 'Place the object flat on a clear table, away from the edge.', taskPhoneStep2: 'Approach it slowly and use the hand position recommended for your device.', taskPhoneStep3: 'Lift it only a short distance above the table, hold briefly, then put it down.',
    taskBlock: 'Pick up a soft object', taskBlockDesc: 'Practice grasping a larger, lightweight object.', taskBlockGoal: 'Pick up a soft ball or foam block, hold it briefly, and place it back.', taskBlockEquipment: 'Choose a soft foam block or light ball that cannot break or cause injury.', taskBlockStep1: 'Put the object on a stable table with enough clear space around it.', taskBlockStep2: 'Line up the prosthetic hand with the object and use your approved grasp pattern.', taskBlockStep3: 'Lift the object a little, pause, and place it back without throwing it.',
    activitySafetyTitle: 'Keep practice safe', activitySafetyDesc: 'Only try activities approved for your specific prosthesis and training plan. Begin seated at a clear table with light, unbreakable objects. Stop if you feel pain, skin irritation, or unexpected movement. Ask your prosthetist or occupational therapist before changing settings or trying a new task.',
    attemptTitle: 'How did this attempt go?', attemptDesc: 'Your answer is a personal practice note, not an automatic measurement from the hand.', outcomeIndependent: 'I did it myself', outcomeAssisted: 'I needed some help', outcomeNotYet: 'Not yet', saveAttempt: 'Save this attempt', attemptSaved: 'Attempt saved in this browser.', viewSessions: 'View my practice log',
    movementPracticeTitle: 'Explore hand movement previews', movementPracticeDesc: 'These examples show the two movements currently available: opening the hand and making a gentle fist.',
    chooseMovement: 'Movement previews', chooseMovementDesc: 'Explore the two movement classes currently represented in the project.',
    selectedMovement: 'Selected movement', movementPreviewTitle: 'Movement preview', whatToNotice: 'What to notice',
    openNotice: 'The fingers are extended and the palm is open.', fistNotice: 'The fingers curl inward to form a closed fist.',
    openHand: 'Open hand', fist: 'Fist', openDesc: 'A relaxed, open-hand position.', fistDesc: 'A controlled closing movement into a fist.',
    planned: 'Future development', pinch: 'Pinch', pointing: 'Pointing', plannedDesc: 'This movement is not available yet.',
    practiceTip: 'Practice safely', practiceTipDesc: 'Follow the instructions your care team gave you. Stop if you feel pain, discomfort, or notice an unexpected movement.',
    monitorTitle: 'Your hand information', monitorDesc: 'Your hand information will appear here when it is connected. Nothing is being shared right now.',
    connectionStatus: 'Connection status', disconnected: 'Disconnected', signalPreview: 'Example display', sampleLabel: 'Example only',
    currentGesture: 'Current gesture', unavailable: 'Unavailable', hardwareNote: 'The display below is an example only. It does not show live activity from your hand.',
    sessionsTitle: 'My practice log', sessionsDesc: 'Review the attempts you chose to record during everyday activity practice.',
    noSessions: 'Your practice log is empty', noSessionsDesc: 'When you save an activity attempt, it will appear here so you can look back at your practice.',
    practiceAttempts: 'Recorded attempts', independentAttempts: 'Done independently', activitiesTried: 'Activities tried', activityOptions: 'activities to explore', practiceLogNote: 'These are notes you added yourself. They are saved in this browser and are not a medical assessment or a live reading from your hand.', deleteAttempt: 'Delete this attempt', noAttemptsRecorded: 'No attempts have been recorded yet.', resultIndependent: 'Done independently', resultAssisted: 'Completed with help', resultNotYet: 'Not yet',
    profileTitle: 'My patient profile', profileDesc: 'View and update your personal, medical, device, support, and privacy information in one secure place.',
    fullName: 'Full name', email: 'Email address', phone: 'Phone number', preferredHand: 'Preferred hand', rightHand: 'Right hand', leftHand: 'Left hand', saveChanges: 'Save changes', saved: 'Account details saved',
    profilePrivacy: 'Your profile information is stored separately from device diagnostics. Doctors can view shared records only with your active consent; developers receive technical device details only.',
    profilePhoto: 'Profile photo', profilePhotoHint: 'Choose a photo or take one with your camera. JPG, PNG, or WebP, up to 5 MB.',
    uploadPhoto: 'Upload photo', takePhoto: 'Take a photo', removePhoto: 'Remove photo', savePhoto: 'Save photo',
    cameraTitle: 'Take a profile photo', capturePhoto: 'Capture photo', cameraCancel: 'Cancel',
    cameraUnavailable: 'Camera access is unavailable. Check your browser permission or upload a photo instead.',
    avatarSaved: 'Profile photo updated.', avatarRemoved: 'Profile photo removed.', avatarTooLarge: 'Choose a smaller image. The optimized photo must be under 150 KB.',
    invalidPhoto: 'Choose a JPG, PNG, or WebP image up to 5 MB.', photoUploadFailed: 'Could not upload the photo. Please try again.',
    passwordSecurity: 'Password & security', changePassword: 'Change password',
    currentPassword: 'Current password', newPassword: 'New password', confirmNewPassword: 'Confirm new password',
    passwordUpdated: 'Password changed successfully. Other signed-in sessions were ended.',
    passwordCurrentInvalid: 'The current password is incorrect.', passwordNotSet: 'This account uses Google sign-in and has no password yet. Use Forgot password on the sign-in screen to create one.',
    passwordSame: 'Choose a password different from your current one.', passwordWeak: 'Use at least 8 characters for your new password.',
    passwordMismatch: 'The new passwords do not match.', passwordChangeFailed: 'Could not change the password. Please try again.',
    passwordChangeHint: 'Confirm your current password before choosing a new one. Other devices will need to sign in again.',
    updatePassword: 'Update password', passwordRequired: 'Enter your current password.',

    settingsTitle: 'Make NEUROGRIP feel right for you', settingsDesc: 'Adjust language and interface preferences for a more comfortable experience.',
    language: 'Language', english: 'English', arabic: 'العربية', appearance: 'Appearance', lightMode: 'Light mode', darkMode: 'Dark mode', switchToLight: 'Switch to light mode', switchToDark: 'Switch to dark mode', themeHelp: 'Choose the light or dark look for the whole website.', motion: 'Interface motion', motionDesc: 'Use subtle transitions and animated interactions.',
    enabled: 'Enabled', reduced: 'Reduced', accessibility: 'Accessibility', accessibilityDesc: 'The interface respects your device’s reduced-motion preference.',
    help: 'Need help?', helpDesc: 'For help with fit, setup, or safe use, follow your care team’s instructions or contact support.',
    demo: 'Demo', demoTag: 'Example only', support: 'Support & Communication', back: 'Back to dashboard', next: 'Next lesson',
    supportedCurrent: 'CURRENT DATASET FOCUS', visualPreview: 'This is a visual learning preview. It does not send commands to the physical hand.',
    futureTitle: 'More movements over time', futureDesc: 'Shown as future possibilities, not active prototype features.',
    noSampleSessions: 'No sample sessions have been added.', placeholderName: 'Your name', placeholderEmail: 'Add an email address', defaultAppearance: 'Default appearance', everydayCompanion: 'YOUR EVERYDAY COMPANION', startWithBasics: 'START WITH THE BASICS', buildConfidence: 'BUILD CONFIDENCE', yourPersonalGuide: 'YOUR PERSONAL GUIDE', learnAtOwnPace: 'STEP-BY-STEP WALKTHROUGH', movementOverview: 'MOVEMENT OVERVIEW', personalActivity: 'YOUR PERSONAL ACTIVITY', personalInformation: 'PERSONAL INFORMATION',
    brandLine: 'Your hand. Your control.', independence: 'Supporting greater independence', account: 'Account', preferences: 'Preferences',
    openMenu: 'Open navigation', closeMenu: 'Close navigation', notifications: 'Notifications', noNotifications: 'You’re all caught up.',
    markAllRead: 'Mark all as read', notificationWelcomeTitle: 'Welcome to NEUROGRIP', notificationWelcomeBody: 'Your account is ready.', notificationNewRequestTitle: 'New patient support request', notificationNewRequestBody: 'A patient has submitted a request for review.', notificationNewReplyTitle: 'New reply in a support request', notificationForwardedTitle: 'A support request was assigned to you', notificationForwardedBody: 'A doctor shared a technical request with you.', notificationStatusTitle: 'Support request status updated', notificationReplyFromPatient: 'A patient replied to the conversation.', notificationReplyFromDoctor: 'Your doctor replied to the conversation.', notificationReplyFromDeveloper: 'The developer replied to the conversation.', notificationStatusFromDoctor: 'The doctor updated the request.', notificationStatusFromDeveloper: 'The developer updated the request.', notificationOpen: 'Open conversation', requestSubject: 'Request',
    profileMenu: 'Profile options', languageMenu: 'Change language', mobileNav: 'Navigation', continue: 'Continue',
  },
  ar: {
    dashboard: 'لوحة التحكم', learning: 'طريقة الاستخدام', specialist: 'بوابة المختصين', supportCenter: 'مركز الدعم والتواصل',
    profile: 'ملفي الشخصي', settings: 'الإعدادات',
    welcome: 'أهلاً بك في NEUROGRIP', subtitle: 'رفيقك الذكي لليد الصناعية — يساعدك على التعلم والتدريب واستخدامها بثقة.',
    watchDemo: 'افتح طريقة الاستخدام', device: 'اتصال اليد', connected: 'متصل', notConnected: 'غير متصل', connectionPending: 'في انتظار حالة الجهاز',
    batteryTitle: 'بطارية اليد', batteryDemo: 'قراءة توضيحية', batteryLive: 'من اليد المتصلة', batteryGood: 'مستوى البطارية جيد', batteryLow: 'البطارية منخفضة — يُرجى إعادة الشحن', charging: 'جارٍ الشحن', notCharging: 'لا يتم الشحن', adjustBattery: 'تغيير النسبة التوضيحية', batteryDemoNotice: 'هذه نسبة توضيحية فقط وليست مستوى البطارية الحقيقي ليدك.', batteryLiveNotice: 'هذه القراءة قادمة من اليد المتصلة.', batteryDetails: 'تفاصيل البطارية',
    connectHint: 'لم تصل إشارة اتصال حتى الآن. تأكد من تشغيل جسر الجهاز أو تواصل مع فريق الدعم.',
    connectedHint: 'تم استقبال إشارة اتصال من جسر الجهاز.',
    pendingHint: 'ستظهر حالة الاتصال بعد وصول بيانات من جسر الجهاز.',
    learnHow: 'تواصل مع الدعم', manageDevice: 'إدارة الجهاز', addDeviceDetails: 'إضافة بيانات الجهاز',
    devicePending: 'غير معيّن حتى الآن.', deviceLoading: 'جارٍ تحميل بيانات الجهاز…',
    deviceProfileHint: 'أدخل الرقم التسلسلي الذي يؤكده لك فريق الدعم.',
    deviceIncomplete: 'بيانات التعيين غير مكتملة.',
    assignedDevice: 'الطرف الصناعي المعيّن', noAssignedDevice: 'غير معيّن حتى الآن.', assignedDoctor: 'الدكتور المسؤول', noAssignedDoctor: 'غير محدد', activeDevice: 'نشط', maintenanceDevice: 'قيد الصيانة', inactiveDevice: 'غير نشط', deviceDetails: 'بيانات الجهاز',
    dashboardEyebrow: 'مساحة المريض', welcomeBack: 'أهلًا بعودتك', dashboardIntro: 'كل ما تحتاجه للتعرّف على يدك والتدريب بأمان وطلب المساعدة في مكان واحد.', careReminder: 'الاستخدام أثناء جلسات تحت الإشراف',
    dashboardHeroTitle: 'ابدأ التعرّف على يد NeuroGrip', dashboardHeroDesc: 'شاهد شرح الاستخدام أولًا، ثم تعرّف على الحركات الأساسية وكيفية التدريب بأمان مع فريق الإشراف.', quickAccess: 'وصول سريع', quickAccessDesc: 'الأقسام التي قد تحتاج إليها موجودة هنا بضغطة واحدة.', howToUseCard: 'طريقة الاستخدام', howToUseCardDesc: 'شاهد الشرح وتعرّف على أساسيات استخدام اليد.', supportCard: 'تواصل مع الدعم', supportCardDesc: 'اطلب المساعدة أو الإرشاد من فريقك عند الحاجة.', profileCard: 'ملفي الشخصي', profileCardDesc: 'راجع بياناتك واليد المفضّلة لديك.', sessionPrep: 'قبل جلسة التدريب', sessionPrepDesc: 'خطوات بسيطة تساعدك على بدء جلسة التدريب براحة وأمان.', prepComfortTitle: 'تأكد من الراحة', prepComfortDesc: 'تأكد أن اليد مريحة، وأخبر المختص إذا شعرت بأي مشكلة.', prepSpaceTitle: 'جهّز مكان التدريب', prepSpaceDesc: 'اجلس أمام سطح ثابت واستخدم أغراضًا خفيفة وآمنة وافق عليها فريقك.', prepGuidanceTitle: 'اتبع خطة التدريب', prepGuidanceDesc: 'تدرّب مع فريق الإشراف، وتوقف عند الشعور بألم أو ملاحظة حركة غير متوقعة.', movementExamples: 'حركات اليد الأساسية', movementExamplesDesc: 'النموذج الحالي يوضح حركتين أساسيتين بسيطتين.', movementNote: 'دي أمثلة توضيحية للحركة، وليست أوامر مباشرة لليد.',
    startPracticing: 'استكشف الحركات', viewAll: 'عرض الكل', helpful: 'خطوة صغيرة تصنع فرقاً',
    helpfulDesc: 'ابدأ بالأساسيات وتقدم بالسرعة المناسبة لك. يمكنك الرجوع لأي درس وقتما تحتاج.',
noMedicalAdvice: 'ما زالت NeuroGrip نموذجًا تجريبيًا. استخدمها فقط أثناء جلسات تحت إشراف الطبيب أو فريق المشروع، وتوقف إذا شعرت بألم أو عدم راحة أو لاحظت حركة غير متوقعة.',
    learningTitle: 'طريقة الاستخدام', learningDesc: 'اتبع الشرح القصير للتعرّف على يد NeuroGrip والحركات الأساسية، وتعلّم كيفية التدريب عليها بأمان مع فريق الإشراف.',
    featuredVideo: 'كيفية استخدام يد NeuroGrip', videoIncluded: 'فيديو شرح الاستخدام',
    videoFixedHint: 'شاهد الشرح واتبع تعليمات الطبيب أو فريق المشروع. استخدم اليد أثناء جلسات التدريب الخاضعة للإشراف فقط.',
    videoMissing: 'فيديو شرح الاستخدام غير متاح حاليًا. حاول مرة أخرى لاحقًا أو تواصل مع فريق الدعم.',
    practiceTitle: 'تدرّب على أنشطة الحياة اليومية', practiceDesc: 'اتدرّب على مهام عملية صغيرة خطوة بخطوة. اختار نشاطًا مناسبًا ومعتمدًا لنوع الطرف الصناعي بتاعك.',
    practiceGuideTitle: 'طريقة بسيطة للتدريب', practiceGuideDesc: 'اختار نشاطًا من حياتك اليومية، واتبع خطواته باستخدام غرض خفيف وآمن، وبعدها سجّل نتيجة المحاولة.',
    practiceStepOneTitle: 'اختار نشاطًا', practiceStepOneDesc: 'ابدأ بمهمة مهمة بالنسبة لك وتكون مناسبة لقدرتك.',
    practiceStepTwoTitle: 'اتبع الخطوات', practiceStepTwoDesc: 'استخدم سطحًا ثابتًا وغرضًا خفيفًا غير قابل للكسر.',
    practiceStepThreeTitle: 'سجّل المحاولة', practiceStepThreeDesc: 'اختار هل نفّذت المهمة وحدك، أو بمساعدة، أو لسه محتاج تحاول تاني.',
    dailyLifeTitle: 'تدريب بسيط لاستقلالية أكبر في يومك', dailyLifeDesc: 'الأنشطة دي مجرد بداية للتدريب. المهام المناسبة بتختلف حسب تصميم الطرف الصناعي وملاءمته وإعداداته.',
    chooseActivity: 'اختار نشاط من حياتك اليومية', chooseActivityDesc: 'اختار مهمة عشان تشوف التجهيز والخطوات وتسجّل نتيجة المحاولة.',
    taskCup: 'مسك كوب', taskCupDesc: 'اتدرّب على مسكة ثابتة ومريحة لكوب خفيف.', taskCupGoal: 'ارفع كوبًا خفيفًا وفارغًا من سطح ثابت، وامسكه قليلًا، ثم أعده إلى مكانه.', taskCupEquipment: 'استخدم كوبًا بلاستيكيًا فارغًا أو كوبًا غير قابل للكسر، وخليه بعيدًا عن حافة الترابيزة.', taskCupStep1: 'ضع الكوب الفارغ على سطح ثابت لا ينزلق ويكون في متناولك.', taskCupStep2: 'قرّب اليد الصناعية حول الكوب باستخدام طريقة المسك التي علّمك إياها فريق الجهاز.', taskCupStep3: 'اقفل اليد بالقدر اللازم فقط، وارفع الكوب مسافة بسيطة، ثم ضعه ببطء.',
    taskSpoon: 'مسك معلقة', taskSpoonDesc: 'اتعوّد على مسك مقبض أداة خفيفة.', taskSpoonGoal: 'اتدرّب على مسك معلقة فارغة وتثبيتها فوق الترابيزة.', taskSpoonEquipment: 'ابدأ بمعلقة خفيفة وفارغة. قد يساعد المقبض السميك المخصص إذا كان مناسبًا لجهازك.', taskSpoonStep1: 'ضع المعلقة على الترابيزة واجعل المقبض في اتجاهك.', taskSpoonStep2: 'استخدم طريقة المسك أو الأداة المساعدة التي أوصى بها فريق الجهاز.', taskSpoonStep3: 'ارفع المعلقة قليلًا فوق الترابيزة، وانتظر لحظة، ثم أعدها بهدوء.',
    taskPhone: 'مسك الموبايل', taskPhoneDesc: 'اتدرّب على مسك غرض خفيف بتستخدمه كل يوم.', taskPhoneGoal: 'ارفع موبايلًا أو غرضًا بنفس حجمه وامسكه بأمان فوق الترابيزة.', taskPhoneEquipment: 'استخدم موبايلًا قديمًا أو جراب حماية أو غرضًا خفيفًا بنفس الحجم أثناء التدريب.', taskPhoneStep1: 'ضع الغرض على ترابيزة فاضية وبعيدة عن الحافة.', taskPhoneStep2: 'قرّب اليد ببطء واستخدم وضع المسك المناسب لجهازك.', taskPhoneStep3: 'ارفع الغرض مسافة صغيرة فوق الترابيزة، وامسكه لحظة، ثم ضعه مرة أخرى.',
    taskBlock: 'التقاط غرض لين', taskBlockDesc: 'اتدرّب على مسك غرض أكبر وخفيف.', taskBlockGoal: 'ارفع كرة لينة أو مكعب إسفنج، وامسكه لحظة، ثم أعده لمكانه.', taskBlockEquipment: 'اختار مكعب إسفنج أو كرة خفيفة وطرية لا تسبب إصابة ولا تتكسر.', taskBlockStep1: 'ضع الغرض على ترابيزة ثابتة مع ترك مساحة فاضية حوله.', taskBlockStep2: 'وجّه اليد الصناعية ناحية الغرض واستخدم طريقة المسك المعتمدة لجهازك.', taskBlockStep3: 'ارفع الغرض قليلًا، وانتظر لحظة، ثم ضعه بهدوء من غير ما ترميه.',
    activitySafetyTitle: 'خلّي التدريب آمن', activitySafetyDesc: 'جرّب فقط الأنشطة المسموح بها لنوع الطرف الصناعي وخطة تدريبك. ابدأ وأنت جالس أمام ترابيزة خالية وبأغراض خفيفة وغير قابلة للكسر. توقف لو حسيت بألم أو تهيّج في الجلد أو حركة غير متوقعة. اسأل أخصائي الأطراف الصناعية أو العلاج الوظيفي قبل تغيير الإعدادات أو تجربة نشاط جديد.',
    attemptTitle: 'المحاولة دي كانت عاملة إزاي؟', attemptDesc: 'إجابتك ملاحظة شخصية عن التدريب، مش قياس تلقائي من اليد.', outcomeIndependent: 'نفّذتها لوحدي', outcomeAssisted: 'احتجت مساعدة بسيطة', outcomeNotYet: 'لسه', saveAttempt: 'احفظ نتيجة المحاولة', attemptSaved: 'تم حفظ المحاولة على هذا المتصفح.', viewSessions: 'عرض سجل التدريب',
    movementPracticeTitle: 'استكشف معاينة حركات اليد', movementPracticeDesc: 'توضح هذه الأمثلة الحركتين المتاحتين حاليًا: فتح اليد وتكوين قبضة بسيطة.',
    chooseMovement: 'معاينة الحركات', chooseMovementDesc: 'استكشف الحركتين الموجودتين حاليًا في المشروع.',
    selectedMovement: 'الحركة المختارة', movementPreviewTitle: 'معاينة الحركة', whatToNotice: 'إيه اللي تلاحظه؟',
    openNotice: 'الأصابع مفرودة وراحة اليد مفتوحة.', fistNotice: 'الأصابع بتنثني للداخل لتكوين قبضة مغلقة.',
    openHand: 'فتح اليد', fist: 'قبضة اليد', openDesc: 'وضع اليد مفتوحة ومرتخية.', fistDesc: 'حركة إغلاق اليد لتكوين قبضة.',
    planned: 'ضمن التطوير المستقبلي', pinch: 'مسك دقيق', pointing: 'الإشارة بالسبابة', plannedDesc: 'هذه الحركة غير متاحة حتى الآن.',
    practiceTip: 'تدرّب بأمان', practiceTipDesc: 'اتبع التعليمات التي تلقيتها من المختص. توقف إذا شعرت بألم أو عدم راحة أو لاحظت حركة غير متوقعة.',
    monitorTitle: 'معلومات اليد', monitorDesc: 'ستظهر معلومات اليد هنا عند توصيلها. لا توجد معلومات مباشرة الآن.',
    connectionStatus: 'حالة الاتصال', disconnected: 'غير متصل', signalPreview: 'عرض توضيحي', sampleLabel: 'مثال فقط',
    currentGesture: 'الحركة الحالية', unavailable: 'غير متاح', hardwareNote: 'الرسم التالي للتوضيح فقط، ولا يعرض حركة يدك الفعلية.',
    sessionsTitle: 'سجل تدريبي', sessionsDesc: 'راجع المحاولات التي سجلتها أثناء التدريب على أنشطة الحياة اليومية.',
    noSessions: 'سجل التدريب فارغ', noSessionsDesc: 'لما تحفظ نتيجة نشاط، هتظهر هنا عشان تقدر تراجع محاولاتك السابقة.',
    practiceAttempts: 'عدد المحاولات المسجلة', independentAttempts: 'تمت بدون مساعدة', activitiesTried: 'الأنشطة التي جربتها', activityOptions: 'أنشطة متاحة', practiceLogNote: 'دي ملاحظات بتسجلها بنفسك وبتتحفظ على المتصفح ده فقط. مش قراءة مباشرة من اليد ولا تقييم طبي.', deleteAttempt: 'حذف المحاولة', noAttemptsRecorded: 'لم يتم تسجيل أي محاولات حتى الآن.', resultIndependent: 'تمت بدون مساعدة', resultAssisted: 'تمت بمساعدة', resultNotYet: 'لم تتم بعد',
    profileTitle: 'ملفي الشخصي', profileDesc: 'اعرض وحدّث بياناتك الشخصية والطبية وبيانات الجهاز والدعم وصلاحيات مشاركة المعلومات من مكان واحد.',
    fullName: 'الاسم بالكامل', email: 'البريد الإلكتروني', phone: 'رقم الهاتف', preferredHand: 'اليد المفضلة', rightHand: 'اليد اليمنى', leftHand: 'اليد اليسرى', saveChanges: 'حفظ التغييرات', saved: 'تم حفظ بيانات الحساب',
    profilePrivacy: 'يتم فصل بيانات ملفك الطبي عن بيانات تشخيص الجهاز. لا يرى الدكتور السجلات إلا بموافقتك، ويطّلع المطوّر على بيانات الجهاز التقنية فقط.',
    profilePhoto: 'الصورة الشخصية', profilePhotoHint: 'ارفع صورة أو التقط واحدة بالكاميرا. JPG أو PNG أو WebP، بحد أقصى 5 ميجابايت.',
    uploadPhoto: 'رفع صورة', takePhoto: 'التقاط صورة', removePhoto: 'حذف الصورة', savePhoto: 'حفظ الصورة',
    cameraTitle: 'التقاط صورة شخصية', capturePhoto: 'التقاط', cameraCancel: 'إلغاء',
    cameraUnavailable: 'الكاميرا غير متاحة. راجع صلاحيات المتصفح أو ارفع صورة من جهازك.',
    avatarSaved: 'تم تحديث الصورة الشخصية.', avatarRemoved: 'تم حذف الصورة الشخصية.', avatarTooLarge: 'اختر صورة أصغر. يجب ألا يتجاوز حجم الصورة بعد ضغطها 150 كيلوبايت.',
    invalidPhoto: 'اختر صورة JPG أو PNG أو WebP لا يتجاوز حجمها 5 ميجابايت.', photoUploadFailed: 'تعذّر رفع الصورة. حاول مرة أخرى.',
    passwordSecurity: 'كلمة المرور والأمان', changePassword: 'تغيير كلمة المرور',
    currentPassword: 'كلمة المرور الحالية', newPassword: 'كلمة المرور الجديدة', confirmNewPassword: 'تأكيد كلمة المرور الجديدة',
    passwordUpdated: 'تم تغيير كلمة المرور بنجاح. تم إنهاء جلسات الدخول على الأجهزة الأخرى.',
    passwordCurrentInvalid: 'كلمة المرور الحالية غير صحيحة.', passwordNotSet: 'هذا الحساب يستخدم Google وليس له كلمة مرور بعد. استخدم «نسيت كلمة المرور» من شاشة الدخول لإنشاء كلمة مرور.',
    passwordSame: 'اختر كلمة مرور مختلفة عن الحالية.', passwordWeak: 'استخدم 8 أحرف على الأقل لكلمة المرور الجديدة.',
    passwordMismatch: 'كلمتا المرور الجديدتان غير متطابقتين.', passwordChangeFailed: 'تعذّر تغيير كلمة المرور. حاول مرة أخرى.',
    passwordChangeHint: 'أكد كلمة المرور الحالية قبل اختيار كلمة جديدة. ستحتاج الأجهزة الأخرى إلى تسجيل الدخول مرة أخرى.',
    updatePassword: 'تحديث كلمة المرور', passwordRequired: 'أدخل كلمة المرور الحالية.',

    settingsTitle: 'اضبط NEUROGRIP كما يناسبك', settingsDesc: 'غيّر اللغة وتفضيلات الواجهة لتجربة أكثر راحة.',
    language: 'اللغة', english: 'English', arabic: 'العربية', appearance: 'المظهر', lightMode: 'الوضع الفاتح', darkMode: 'الوضع الداكن', switchToLight: 'التبديل إلى الوضع الفاتح', switchToDark: 'التبديل إلى الوضع الداكن', themeHelp: 'اختر المظهر الفاتح أو الداكن لتطبيقه على الموقع بالكامل.', motion: 'حركة الواجهة', motionDesc: 'استخدام انتقالات بسيطة وتفاعلات متحركة.',
    enabled: 'مفعّل', reduced: 'مخفّض', accessibility: 'إمكانية الوصول', accessibilityDesc: 'تحترم الواجهة إعداد تقليل الحركة الموجود على جهازك.',
    help: 'هل تحتاج إلى مساعدة؟', helpDesc: 'للمساعدة في ضبط اليد أو تجهيزها أو استخدامها بأمان، اتبع تعليمات المختص أو تواصل مع فريق الدعم.',
    demo: 'تجريبي', demoTag: 'مثال توضيحي', support: 'مركز الدعم والتواصل', back: 'العودة للوحة التحكم', next: 'الدرس التالي',
    supportedCurrent: 'محور بيانات المشروع الحالية', visualPreview: 'هذه معاينة تعليمية فقط ولا ترسل أوامر إلى اليد الصناعية الفعلية.',
    futureTitle: 'حركات إضافية مستقبلاً', futureDesc: 'هذه إمكانيات مستقبلية وليست خصائص مفعّلة في النموذج الحالي.',
    noSampleSessions: 'لم تتم إضافة جلسات تجريبية.', placeholderName: 'اسمك', placeholderEmail: 'أضف البريد الإلكتروني', defaultAppearance: 'المظهر الافتراضي', everydayCompanion: 'رفيقك اليومي', startWithBasics: 'ابدأ بالأساسيات', buildConfidence: 'ابنِ ثقتك', yourPersonalGuide: 'دليلك الشخصي', learnAtOwnPace: 'شرح خطوة بخطوة', movementOverview: 'نظرة على الحركة', personalActivity: 'نشاطك الشخصي', personalInformation: 'المعلومات الشخصية',
    brandLine: 'يدك. تحكمك.', independence: 'خطوة نحو استقلالية أكبر', account: 'الحساب', preferences: 'التفضيلات',
    openMenu: 'فتح القائمة', closeMenu: 'إغلاق القائمة', notifications: 'الإشعارات', noNotifications: 'لا توجد إشعارات جديدة.',
    markAllRead: 'تحديد الكل كمقروء', notificationWelcomeTitle: 'أهلًا بك في NEUROGRIP', notificationWelcomeBody: 'تم إنشاء حسابك بنجاح.', notificationNewRequestTitle: 'بلاغ دعم جديد من مريض', notificationNewRequestBody: 'أرسل أحد المرضى بلاغًا جديدًا للمراجعة.', notificationNewReplyTitle: 'رد جديد على بلاغ دعم', notificationForwardedTitle: 'تم تحويل بلاغ دعم إليك', notificationForwardedBody: 'شارك الدكتور معك بلاغًا يحتاج إلى مراجعة تقنية.', notificationStatusTitle: 'تم تحديث حالة بلاغ دعم', notificationReplyFromPatient: 'المريض أضاف ردًا إلى المحادثة.', notificationReplyFromDoctor: 'الدكتور رد على المحادثة.', notificationReplyFromDeveloper: 'المطوّر رد على المحادثة.', notificationStatusFromDoctor: 'قام الدكتور بتحديث حالة البلاغ.', notificationStatusFromDeveloper: 'قام المطوّر بتحديث حالة البلاغ.', notificationOpen: 'فتح المحادثة', requestSubject: 'البلاغ',
    profileMenu: 'خيارات الملف الشخصي', languageMenu: 'تغيير اللغة', mobileNav: 'التنقل', continue: 'متابعة',
  },
}

const navItems: { id: Page; icon: typeof Home; key: string }[] = [
  { id: 'dashboard', icon: Home, key: 'dashboard' },
  { id: 'learning', icon: MonitorPlay, key: 'learning' },
  { id: 'support', icon: MessageCircle, key: 'supportCenter' },
  { id: 'profile', icon: UserRound, key: 'profile' },
  { id: 'settings', icon: Settings, key: 'settings' },
]

const specialistNavItems: { id: Page; icon: typeof Home; key: string }[] = [
  { id: 'specialist', icon: Stethoscope, key: 'specialist' },
  { id: 'support', icon: MessageCircle, key: 'supportCenter' },
  { id: 'settings', icon: Settings, key: 'settings' },
]


function readStorage<T>(key: string, fallback: T): T {
  try {
    const raw = localStorage.getItem(key)
    return raw ? (JSON.parse(raw) as T) : fallback
  } catch {
    return fallback
  }
}

function App() {
  const [session, setSession] = useState<AuthSession | null>(() => {
    return null
  })
  const [loginLanguage, setLoginLanguage] = useState<Language>(() => readStorage<Language>('neurogrip-login-language', 'en'))
  const [loginTheme, setLoginTheme] = useState<'light' | 'dark'>(() => readStorage<'light' | 'dark'>('neurogrip-login-theme', 'light'))
  const [checkingSession, setCheckingSession] = useState(true)
  const [authServiceError, setAuthServiceError] = useState(false)
  const [authProviders, setAuthProviders] = useState<AuthProviders>({ google: false, passwordReset: false })

  useEffect(() => {
    let active = true
    fetch('/api/auth/providers', { cache: 'no-store' })
      .then(async (response) => response.ok ? await response.json() as AuthProviders : null)
      .then((providers) => { if (active && providers) setAuthProviders(providers) })
      .catch(() => { /* Provider availability is checked again when an action is submitted. */ })
    fetch('/api/auth/me')
      .then(async (response) => {
        if (!response.ok) return null
        const user = await response.json() as AuthSession
        const access = await fetch(`/api/${user.role}/workspace`)
        return access.ok ? user : null
      })
      .then((user) => { if (active) setSession(user) })
      .catch(() => { if (active) setAuthServiceError(true) })
      .finally(() => { if (active) setCheckingSession(false) })
    return () => { active = false }
  }, [])

  useEffect(() => {
    document.documentElement.lang = loginLanguage
    document.documentElement.dir = loginLanguage === 'ar' ? 'rtl' : 'ltr'
    document.documentElement.dataset.theme = loginTheme
    localStorage.setItem('neurogrip-login-language', JSON.stringify(loginLanguage))
    localStorage.setItem('neurogrip-login-theme', JSON.stringify(loginTheme))
  }, [loginLanguage, loginTheme])

  const login = async (role: UserRole, email: string, password: string): Promise<boolean | null> => {
    try {
      const response = await fetch('/api/auth/login', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ role, email, password }),
      })
      if (!response.ok) {
        if (response.status >= 500) setAuthServiceError(true)
        return response.status >= 500 ? null : false
      }
      const data = await response.json() as { user: AuthSession }
      const access = await fetch(`/api/${data.user.role}/workspace`)
      if (!access.ok) {
        if (access.status >= 500) setAuthServiceError(true)
        return access.status >= 500 ? null : false
      }
      setSession(data.user)
      setAuthServiceError(false)
      return true
    } catch {
      setAuthServiceError(true)
      return null
    }
  }

  const register = async (details: { role: UserRole; name: string; email: string; password: string; phone: string; preferredHand?: 'right' | 'left'; acceptTerms: boolean }): Promise<string | null> => {
    try {
      const response = await fetch('/api/auth/register', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(details),
      })
      const data = await response.json() as { user?: AuthSession; code?: string }
      if (!response.ok || !data.user) {
        if (response.status >= 500) setAuthServiceError(true)
        return data.code || 'registration_failed'
      }
      const access = await fetch(`/api/${data.user.role}/workspace`)
      if (!access.ok) {
        if (access.status >= 500) setAuthServiceError(true)
        return access.status >= 500 ? 'service_unavailable' : 'registration_failed'
      }
      setSession(data.user)
      setAuthServiceError(false)
      return null
    } catch {
      setAuthServiceError(true)
      return null
    }
  }

  const requestPasswordReset = async (email: string): Promise<string | null> => {
    try {
      const response = await fetch('/api/auth/forgot-password', {
        method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ email }),
      })
      const data = await response.json() as { code?: string }
      if (!response.ok) return data.code || 'reset_request_failed'
      return null
    } catch {
      setAuthServiceError(true)
      return 'service_error'
    }
  }

  const completePasswordReset = async (token: string, password: string): Promise<string | null> => {
    try {
      const response = await fetch('/api/auth/reset-password', {
        method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ token, password }),
      })
      const data = await response.json() as { user?: AuthSession; code?: string }
      if (!response.ok || !data.user) return data.code || 'reset_failed'
      setSession(data.user)
      setAuthServiceError(false)
      return null
    } catch {
      setAuthServiceError(true)
      return 'service_error'
    }
  }

  const beginGoogleSignIn = async (acceptTerms: boolean): Promise<string | null> => {
    try {
      const response = await fetch('/api/auth/google/start', {
        method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ acceptTerms }),
      })
      const data = await response.json() as { url?: string; code?: string }
      if (!response.ok || !data.url) return data.code || 'google_signin_failed'
      window.location.assign(data.url)
      return null
    } catch {
      setAuthServiceError(true)
      return 'service_error'
    }
  }

  const logout = async () => {
    try { await fetch('/api/auth/logout', { method: 'POST' }) } catch { /* the local view still signs out */ }
    setSession(null)
  }

  if (checkingSession) return <div className="auth-loading">NEUROGRIP</div>

  return session ? (
    <WorkspaceApp key={session.userId} session={session} onLogout={logout} fallbackLanguage={loginLanguage} fallbackTheme={loginTheme} />
  ) : (
    <LoginScreen
      language={loginLanguage}
      theme={loginTheme}
      onLanguageChange={setLoginLanguage}
      onThemeChange={setLoginTheme}
      onLogin={login}
      onRegister={register}
      onForgotPassword={requestPasswordReset}
      onResetPassword={completePasswordReset}
      onGoogleSignIn={beginGoogleSignIn}
      providers={authProviders}
      serviceError={authServiceError}
    />
  )
}

function LoginScreen({
  language, theme, onLanguageChange, onThemeChange, onLogin, onRegister,
  onForgotPassword, onResetPassword, onGoogleSignIn, providers, serviceError,
}: {
  language: Language
  theme: 'light' | 'dark'
  onLanguageChange: (language: Language) => void
  onThemeChange: (theme: 'light' | 'dark') => void
  onLogin: (role: UserRole, email: string, password: string) => Promise<boolean | null>
  onRegister: (details: {
    role: UserRole; name: string; email: string; password: string;
    phone: string; preferredHand?: 'right' | 'left'; acceptTerms: boolean
  }) => Promise<string | null>
  onForgotPassword: (email: string) => Promise<string | null>
  onResetPassword: (token: string, password: string) => Promise<string | null>
  onGoogleSignIn: (acceptTerms: boolean) => Promise<string | null>
  providers: AuthProviders
  serviceError: boolean
}) {
  const isArabic = language === 'ar'
  const [mode, setMode] = useState<'login' | 'register' | 'forgot' | 'reset'>('login')
  const [role, setRole] = useState<UserRole>('patient')
  const [name, setName] = useState('')
  const [email, setEmail] = useState('')
  const [phone, setPhone] = useState('')
  const [preferredHand, setPreferredHand] = useState<'right' | 'left'>('right')
  const [password, setPassword] = useState('')
  const [confirmPassword, setConfirmPassword] = useState('')
  const [resetToken, setResetToken] = useState('')
  const [termsAccepted, setTermsAccepted] = useState(false)
  const [showPassword, setShowPassword] = useState(false)
  const [error, setError] = useState('')
  const [notice, setNotice] = useState('')
  const [submitting, setSubmitting] = useState(false)

  const labels = isArabic ? {
    eyebrow: 'مساحة حسابك الآمنة',
    title: 'مرحبًا بك في NEUROGRIP',
    subtitle: 'حساب واحد يوصّلك لتجربة اليد الصناعية، التعلّم، والمتابعة.',
    patient: 'المريض', patientDesc: 'التعلّم والتدريب ومتابعة اليد',
    doctor: 'الدكتور', doctorDesc: 'الحالات والتقارير والمتابعة',
    developer: 'المطوّر', developerDesc: 'متابعة مشكلات اليد وصيانتها',
    name: 'الاسم بالكامل', email: 'البريد الإلكتروني', phone: 'رقم الهاتف (اختياري)',
    password: 'كلمة المرور', confirmPassword: 'تأكيد كلمة المرور',
    preferredHand: 'اليد المفضّلة',
    rightHand: 'اليمنى', leftHand: 'اليسرى',
    login: 'تسجيل الدخول', register: 'إنشاء حساب', forgot: 'نسيت كلمة المرور؟',
    switchRegister: 'ليس لديك حساب؟ أنشئ حسابًا جديدًا',
    switchLogin: 'لديك حساب بالفعل؟ سجّل الدخول',
    sendReset: 'إرسال رابط الاستعادة', resetTitle: 'استعادة كلمة المرور',
    resetSubtitle: 'اكتب بريدك الإلكتروني وسنرسل لك رابطًا آمنًا لإعادة تعيين كلمة المرور.',
    newPassword: 'كلمة المرور الجديدة', savePassword: 'حفظ كلمة المرور الجديدة',
    back: 'العودة لتسجيل الدخول', google: 'المتابعة باستخدام Google',
    googleSetup: 'تسجيل Google لم يتم إعداده بعد.',
    googleTeamOnly: 'حسابات الدكتور والمطوّر تستخدم البريد الإلكتروني وكلمة المرور.',
    loading: 'جارٍ التنفيذ...', show: 'إظهار', hide: 'إخفاء',
    language: 'English', themeLight: 'الوضع الفاتح', themeDark: 'الوضع الداكن',
    strength: 'قوة كلمة المرور', weak: 'ضعيفة', medium: 'متوسطة', strong: 'قوية',
    terms: 'أوافق على شروط استخدام NEUROGRIP وإشعار الخصوصية، وأفهم أن المنصة نموذج تخرّج وليست نظامًا طبيًا معتمدًا.',
    roleNote: 'اختار نوع حسابك للوصول إلى المساحة المناسبة.',
    brandPoints: ['حساب شخصي لكل مستخدم', 'جلسات دخول آمنة', 'مساحات منفصلة حسب الدور'],
    errors: {
      invalid_login: 'بيانات الدخول غير صحيحة لهذا النوع من الحسابات.',
      invalid_name: 'اكتب اسمًا صحيحًا من حرفين على الأقل.',
      invalid_email: 'اكتب بريدًا إلكترونيًا صحيحًا.',
      invalid_phone: 'رقم الهاتف غير صحيح. استخدم أرقامًا دولية أو محلية.',
      weak_password: 'كلمة المرور يجب ألا تقل عن 8 أحرف.',
      email_exists: 'هذا البريد مسجل بالفعل. جرّب تسجيل الدخول.',
      invalid_role: 'نوع الحساب غير صحيح.',
      invalid_registration: 'تعذّر إنشاء الحساب. راجع البيانات وحاول مرة أخرى.',
      registration_failed: 'تعذّر إكمال التسجيل. حاول مرة أخرى.',
      password_mismatch: 'كلمتا المرور غير متطابقتين.',
      terms_required: 'يجب الموافقة على الشروط وإشعار الخصوصية للمتابعة.',
      rate_limited: 'محاولات كثيرة. انتظر دقيقة ثم حاول مرة أخرى.',
      email_not_configured: 'خدمة إرسال البريد لم يتم إعدادها بعد. تواصل مع مسؤول المشروع.',
      email_delivery_failed: 'تعذّر إرسال البريد الآن. حاول مرة أخرى لاحقًا.',
      reset_request_failed: 'تعذّر طلب استعادة كلمة المرور.',
      reset_token_invalid: 'رابط الاستعادة غير صالح أو انتهت صلاحيته. اطلب رابطًا جديدًا.',
      reset_failed: 'تعذّر تغيير كلمة المرور. اطلب رابط استعادة جديدًا.',
      google_not_configured: 'تسجيل الدخول باستخدام Google يحتاج إلى إعداد من مسؤول المشروع.',
      google_signin_failed: 'تعذّر بدء تسجيل Google.',
      google_cancelled: 'تم إلغاء تسجيل الدخول باستخدام Google.',
      google_state_invalid: 'تعذّر التحقق من جلسة Google. حاول مرة أخرى.',
      google_state_expired: 'انتهت صلاحية محاولة تسجيل Google. ابدأ من جديد.',
      google_exchange_failed: 'تعذّر إكمال الاتصال بحساب Google.',
      google_link_requires_password: 'هذا البريد مسجّل مسبقًا. سجّل الدخول بكلمة المرور أولًا.',
      google_account_conflict: 'حساب Google مرتبط بحساب آخر بالفعل.',
      google_account_unavailable: 'تعذّر فتح الحساب المرتبط بـGoogle.',
      google_failed: 'تعذّر إكمال تسجيل Google. حاول مرة أخرى.',
      service_error: 'خدمة الحسابات غير متاحة حاليًا. حاول مرة أخرى بعد قليل.',
    } as Record<string, string>,
    resetSent: 'لو البريد مسجل لدينا، سيصلك رابط استعادة صالح لمدة 30 دقيقة.',
    resetComplete: 'تم تغيير كلمة المرور. جارٍ تسجيل دخولك...',
    noEmailService: 'استعادة كلمة المرور غير متاحة حتى يتم إعداد خدمة البريد.',
  } : {
    eyebrow: 'YOUR SECURE ACCOUNT SPACE',
    title: 'Welcome to NEUROGRIP',
    subtitle: 'One account for your prosthetic-hand learning, support, and progress.',
    patient: 'Patient', patientDesc: 'Learning, practice, and hand status',
    doctor: 'Doctor', doctorDesc: 'Cases, reports, and follow-up',
    developer: 'Developer', developerDesc: 'Hand maintenance and troubleshooting',
    name: 'Full name', email: 'Email address', phone: 'Phone number (optional)',
    password: 'Password', confirmPassword: 'Confirm password',
    preferredHand: 'Preferred hand',
    rightHand: 'Right', leftHand: 'Left',
    login: 'Sign in', register: 'Create account', forgot: 'Forgot password?',
    switchRegister: 'New to NEUROGRIP? Create an account',
    switchLogin: 'Already have an account? Sign in',
    sendReset: 'Send recovery link', resetTitle: 'Reset your password',
    resetSubtitle: 'Enter your email and we will send a secure, one-time password reset link.',
    newPassword: 'New password', savePassword: 'Save new password',
    back: 'Back to sign in', google: 'Continue with Google',
    googleSetup: 'Google sign-in has not been configured yet.',
    googleTeamOnly: 'Doctor and Developer accounts use email and password sign-in.',
    loading: 'Please wait...', show: 'Show', hide: 'Hide',
    language: 'العربية', themeLight: 'Light', themeDark: 'Dark',
    strength: 'Password strength', weak: 'Weak', medium: 'Medium', strong: 'Strong',
    terms: 'I agree to the NEUROGRIP Terms of Use and Privacy Notice, and understand this is a graduation-project prototype, not a certified medical system.',
    roleNote: 'Choose your account type to open the correct workspace.',
    brandPoints: ['A personal account for every user', 'Secure, persistent sign-in sessions', 'Separate workspaces by role'],
    errors: {
      invalid_login: 'The sign-in details do not match this account type.',
      invalid_name: 'Enter a valid name with at least two characters.',
      invalid_email: 'Enter a valid email address.',
      invalid_phone: 'Enter a valid phone number.',
      weak_password: 'Password must be at least 8 characters.',
      email_exists: 'This email is already registered. Try signing in.',
      invalid_role: 'The selected account type is invalid.',
      invalid_registration: 'Could not create the account. Check the details and try again.',
      registration_failed: 'Registration could not be completed. Please try again.',
      password_mismatch: 'The passwords do not match.',
      terms_required: 'Accept the terms and privacy notice to continue.',
      rate_limited: 'Too many attempts. Wait one minute and try again.',
      email_not_configured: 'Password recovery email has not been configured yet. Contact the project administrator.',
      email_delivery_failed: 'We could not send the email right now. Please try again later.',
      reset_request_failed: 'Could not request a password reset.',
      reset_token_invalid: 'This reset link is invalid or expired. Request a new link.',
      reset_failed: 'Could not change the password. Request a new reset link.',
      google_not_configured: 'Google sign-in needs to be configured by the project administrator.',
      google_signin_failed: 'Could not start Google sign-in.',
      google_cancelled: 'Google sign-in was cancelled.',
      google_state_invalid: 'We could not validate the Google sign-in session. Please try again.',
      google_state_expired: 'The Google sign-in request expired. Please start again.',
      google_exchange_failed: 'We could not complete the connection with Google.',
      google_link_requires_password: 'This email already has an account. Sign in with your password first.',
      google_account_conflict: 'This Google account is already linked to a different account.',
      google_account_unavailable: 'We could not open the Google-linked account.',
      google_failed: 'Google sign-in could not be completed. Please try again.',
      service_error: 'The account service is temporarily unavailable. Please try again shortly.',
    } as Record<string, string>,
    resetSent: 'If an account exists for that email, a reset link will arrive shortly. The link is valid for 30 minutes.',
    resetComplete: 'Your password has been updated. Signing you in...',
    noEmailService: 'Password recovery is unavailable until email delivery is configured.',
  }

  useEffect(() => {
    const params = new URLSearchParams(window.location.search)
    const authError = params.get('authError')
    if (authError) setError(authError)
    const hashParams = new URLSearchParams(window.location.hash.replace(/^#/, ''))
    const token = hashParams.get('reset')
    if (token) {
      setResetToken(token)
      setMode('reset')
      setNotice('')
    }
    if (authError || token || params.has('auth')) {
      window.history.replaceState({}, document.title, window.location.pathname)
    }
  }, [])

  const passwordRules = [
    password.length >= 8,
    /[a-z]/.test(password),
    /[A-Z]/.test(password),
    /\d/.test(password),
    /[^a-zA-Z0-9]/.test(password),
  ]
  const strength = passwordRules.filter(Boolean).length
  const strengthText = strength <= 2 ? labels.weak : strength <= 4 ? labels.medium : labels.strong
  const clearFeedback = () => {
    setError('')
    setNotice('')
  }
  const chooseRole = (nextRole: UserRole) => {
    setRole(nextRole)
    setEmail('')
    setPassword('')
    setConfirmPassword('')
    clearFeedback()
  }
  const changeMode = (nextMode: 'login' | 'register' | 'forgot' | 'reset') => {
    setMode(nextMode)
    setPassword('')
    setConfirmPassword('')
    clearFeedback()
  }

  const submit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault()
    setSubmitting(true)
    clearFeedback()
    try {
      if (mode === 'login') {
        const result = await onLogin(role, email, password)
        if (result === false) setError('invalid_login')
        else if (result === null) setError('service_error')
      } else if (mode === 'register') {
        if (password !== confirmPassword) {
          setError('password_mismatch')
          return
        }
        if (!termsAccepted) {
          setError('terms_required')
          return
        }
        const result = await onRegister({
          role, name, email, password, phone, ...(role === 'patient' ? { preferredHand } : {}), acceptTerms: termsAccepted,
        })
        if (result) setError(result)
      } else if (mode === 'forgot') {
        const result = await onForgotPassword(email)
        if (result) setError(result)
        else setNotice(labels.resetSent)
      } else if (mode === 'reset') {
        if (password !== confirmPassword) {
          setError('password_mismatch')
          return
        }
        const result = await onResetPassword(resetToken, password)
        if (result) setError(result)
        else setNotice(labels.resetComplete)
      }
    } finally {
      setSubmitting(false)
    }
  }

  const handleGoogleSignIn = async () => {
    clearFeedback()
    if (!termsAccepted) {
      setError('terms_required')
      return
    }
    if (!providers.google) {
      setError('google_not_configured')
      return
    }
    setSubmitting(true)
    const result = await onGoogleSignIn(termsAccepted)
    if (result) setError(result)
    setSubmitting(false)
  }

  const showRoles = mode === 'login' || mode === 'register'
  const showGoogle = showRoles && role === 'patient'
  const currentTitle = mode === 'login'
    ? (isArabic ? 'سجّل الدخول إلى حسابك' : 'Sign in to your account')
    : mode === 'register'
      ? (isArabic ? 'ابدأ حسابك الجديد' : 'Create your NEUROGRIP account')
      : mode === 'forgot' ? labels.resetTitle : (isArabic ? 'اختار كلمة مرور جديدة' : 'Choose a new password')
  const currentSubtitle = mode === 'login'
    ? labels.roleNote
    : mode === 'register'
      ? (isArabic ? 'أدخل بياناتك الأساسية لتجهيز مساحتك الشخصية.' : 'Add a few details to personalize your account.')
      : mode === 'forgot' ? labels.resetSubtitle : (isArabic ? 'استخدم كلمة مرور قوية لم تستخدمها من قبل.' : 'Choose a strong password you have not used before.')

  return (
    <div className={`auth-screen auth-screen--${mode} ${theme === 'dark' ? 'theme-dark' : 'theme-light'}`} dir={isArabic ? 'rtl' : 'ltr'}>
      <div className="auth-toolbar">
        <button type="button" onClick={() => onLanguageChange(isArabic ? 'en' : 'ar')}><Globe2 size={16} />{labels.language === 'English' ? 'English' : 'العربية'}</button>
        <button type="button" onClick={() => onThemeChange(theme === 'dark' ? 'light' : 'dark')}>{theme === 'dark' ? <Sun size={16} /> : <Moon size={16} />}{theme === 'dark' ? labels.themeLight : labels.themeDark}</button>
      </div>
      <div className={`auth-layout auth-layout--${mode}`}>
        <section className="auth-brand-panel">
          <div className="auth-brand-mark"><Hand size={34} /><span /></div>
          <div className="auth-brand-name">NEURO<span>GRIP</span></div>
          <span className="auth-eyebrow">{labels.eyebrow}</span>
          <h1>{labels.title}</h1>
          <p>{labels.subtitle}</p>
          <div className="auth-brand-points">
            {labels.brandPoints.map((point) => <div className="auth-brand-point" key={point}><CheckCircle2 size={16} /><span>{point}</span></div>)}
          </div>
          <div className="auth-brand-art"><img src="/assets/prosthetic-hero.png" alt="" /></div>
          <div className="auth-brand-footer"><ShieldCheck size={15} /><span>NEUROGRIP · EMG SMART PROSTHETIC</span></div>
        </section>

        <section className={`auth-card auth-card-${mode} ${mode === 'register' ? 'auth-card-register' : ''}`}>
          <div className="auth-card-heading">
            <span className="auth-lock-icon">{mode === 'forgot' || mode === 'reset' ? <Mail size={19} /> : <LockKeyhole size={19} />}</span>
            <div><span className="auth-card-kicker">NEUROGRIP / ACCOUNT</span><h2>{currentTitle}</h2><p>{currentSubtitle}</p></div>
          </div>

          {showRoles && (
            <div className="auth-role-grid" role="group" aria-label={isArabic ? 'نوع الحساب' : 'Account type'}>
              <button type="button" className={`auth-role-card ${role === 'patient' ? 'selected' : ''}`} onClick={() => chooseRole('patient')} aria-pressed={role === 'patient'}><UserRound size={21} /><strong>{labels.patient}</strong><small>{labels.patientDesc}</small></button>
              <button type="button" className={`auth-role-card ${role === 'doctor' ? 'selected' : ''}`} onClick={() => chooseRole('doctor')} aria-pressed={role === 'doctor'}><Stethoscope size={21} /><strong>{labels.doctor}</strong><small>{labels.doctorDesc}</small></button>
              <button type="button" className={`auth-role-card ${role === 'developer' ? 'selected' : ''}`} onClick={() => chooseRole('developer')} aria-pressed={role === 'developer'}><Code2 size={21} /><strong>{labels.developer}</strong><small>{labels.developerDesc}</small></button>
            </div>
          )}

          {showGoogle && mode === 'login' && (
            <div className="auth-social-primary">
              <label className="auth-terms-row auth-login-terms">
                <input type="checkbox" checked={termsAccepted} onChange={(event) => setTermsAccepted(event.target.checked)} />
                <span>{labels.terms}</span>
              </label>
              <button type="button" className="auth-google-button auth-google-button-primary" onClick={handleGoogleSignIn} disabled={submitting || !providers.google} title={!providers.google ? labels.googleSetup : ''}>
                <svg className="auth-google-logo" viewBox="0 0 48 48" aria-hidden="true">
                  <path fill="#4285F4" d="M43.6 24.5c0-1.4-.1-2.8-.4-4.1H24v7.8h11c-.5 2.5-1.9 4.6-4.1 6v5h6.6c3.9-3.6 6.1-8.8 6.1-14.7z"/>
                  <path fill="#34A853" d="M24 44c5.5 0 10.1-1.8 13.5-4.9l-6.6-5c-1.8 1.2-4 1.9-6.9 1.9-5.3 0-9.8-3.6-11.4-8.4H5.8v5.2C9.2 39.5 16 44 24 44z"/>
                  <path fill="#FBBC05" d="M12.6 27.6a12 12 0 0 1 0-7.2v-5.2H5.8a20 20 0 0 0 0 17.6l6.8-5.2z"/>
                  <path fill="#EA4335" d="M24 12c3 0 5.7 1 7.8 3.1l5.8-5.8C34.1 5.9 29.5 4 24 4 16 4 9.2 8.5 5.8 15.2l6.8 5.2C14.2 15.6 18.7 12 24 12z"/>
                </svg>
                <span className="auth-google-button-copy"><strong>{labels.google}</strong></span>
              </button>
              <div className="auth-divider auth-email-divider"><span>{isArabic ? 'أو سجّل بالبريد الإلكتروني' : 'OR SIGN IN WITH EMAIL'}</span></div>
            </div>
          )}

          <form className="auth-form" onSubmit={submit}>
            {mode === 'register' && (
              <div className="auth-field-grid">
                <label>{labels.name}<input type="text" autoComplete="name" minLength={2} maxLength={80} required value={name} onChange={(event) => setName(event.target.value)} placeholder={isArabic ? 'مثال: أحمد محمد' : 'e.g. Ahmed Mohamed'} /></label>
                <label>{labels.phone}<input type="tel" autoComplete="tel" maxLength={30} value={phone} onChange={(event) => setPhone(event.target.value)} placeholder="+20 1xx xxx xxxx" /></label>
              </div>
            )}
            {(mode === 'login' || mode === 'register' || mode === 'forgot') && (
              <label>{labels.email}<input type="email" autoComplete="username" required value={email} onChange={(event) => setEmail(event.target.value)} placeholder="name@example.com" /></label>
            )}
            {mode === 'register' && role === 'patient' && (
              <label>{labels.preferredHand}
                <select value={preferredHand} onChange={(event) => setPreferredHand(event.target.value as 'right' | 'left')}>
                  <option value="right">{labels.rightHand}</option><option value="left">{labels.leftHand}</option>
                </select>
              </label>
            )}
            {(mode === 'login' || mode === 'register' || mode === 'reset') && (
              <>
                <label>{mode === 'reset' ? labels.newPassword : labels.password}
                  <div className="auth-password-field">
                    <input type={showPassword ? 'text' : 'password'} autoComplete={mode === 'login' ? 'current-password' : 'new-password'} minLength={mode === 'login' ? undefined : 8} required value={password} onChange={(event) => setPassword(event.target.value)} />
                    <button type="button" aria-label={showPassword ? labels.hide : labels.show} onClick={() => setShowPassword((current) => !current)}>{showPassword ? <EyeOff size={17} /> : <Eye size={17} />}</button>
                  </div>
                  {mode !== 'login' && password.length > 0 && (
                    <div className="auth-password-strength" aria-live="polite">
                      <div className="auth-strength-bars">{[1, 2, 3, 4, 5].map((step) => <span key={step} className={strength >= step ? `filled level-${strength}` : ''} />)}</div>
                      <small>{labels.strength}: {strengthText}</small>
                    </div>
                  )}
                </label>
                {(mode === 'register' || mode === 'reset') && (
                  <label>{labels.confirmPassword}
                    <input type="password" autoComplete="new-password" minLength={8} required value={confirmPassword} onChange={(event) => setConfirmPassword(event.target.value)} />
                  </label>
                )}
              </>
            )}
            {mode === 'register' && (
              <label className="auth-terms-row">
                <input type="checkbox" checked={termsAccepted} onChange={(event) => setTermsAccepted(event.target.checked)} />
                <span>{labels.terms}</span>
              </label>
            )}

            {mode === 'login' && (
              <div className="auth-form-meta"><span>{isArabic ? 'محمي بتشفير الجلسات' : 'Protected with secure sessions'}</span><button type="button" onClick={() => changeMode('forgot')}>{labels.forgot}</button></div>
            )}
            {mode === 'forgot' && !providers.passwordReset && <div className="auth-info-note"><Info size={16} /><span>{labels.noEmailService}</span></div>}
            {mode === 'forgot' && providers.passwordReset && <div className="auth-info-note"><Mail size={16} /><span>{isArabic ? 'سنرسل رابطًا صالحًا لمرة واحدة وينتهي بعد 30 دقيقة.' : 'We will send a one-time link that expires after 30 minutes.'}</span></div>}

            {error && <div className="auth-error" role="alert">{labels.errors[error] || error}</div>}
            {serviceError && <div className="auth-error" role="alert">{labels.errors.service_error}</div>}
            {notice && <div className="auth-success-note" role="status"><CheckCircle2 size={17} /><span>{notice}</span></div>}

            <button className="auth-submit" type="submit" disabled={submitting || (mode === 'forgot' && !providers.passwordReset)}>
              {submitting ? labels.loading : mode === 'login' ? labels.login : mode === 'register' ? labels.register : mode === 'forgot' ? labels.sendReset : labels.savePassword}
              {!submitting && <ArrowRight size={17} />}
            </button>
          </form>

          {showGoogle && mode === 'register' && (
            <div className="auth-social-secondary">
              <div className="auth-divider"><span>{isArabic ? 'أو أنشئ حسابك باستخدام' : 'OR CREATE AN ACCOUNT WITH'}</span></div>
              <button type="button" className="auth-google-button" onClick={handleGoogleSignIn} disabled={submitting || !providers.google} title={!providers.google ? labels.googleSetup : ''}>
                <svg className="auth-google-logo" viewBox="0 0 48 48" aria-hidden="true">
                  <path fill="#4285F4" d="M43.6 24.5c0-1.4-.1-2.8-.4-4.1H24v7.8h11c-.5 2.5-1.9 4.6-4.1 6v5h6.6c3.9-3.6 6.1-8.8 6.1-14.7z"/>
                  <path fill="#34A853" d="M24 44c5.5 0 10.1-1.8 13.5-4.9l-6.6-5c-1.8 1.2-4 1.9-6.9 1.9-5.3 0-9.8-3.6-11.4-8.4H5.8v5.2C9.2 39.5 16 44 24 44z"/>
                  <path fill="#FBBC05" d="M12.6 27.6a12 12 0 0 1 0-7.2v-5.2H5.8a20 20 0 0 0 0 17.6l6.8-5.2z"/>
                  <path fill="#EA4335" d="M24 12c3 0 5.7 1 7.8 3.1l5.8-5.8C34.1 5.9 29.5 4 24 4 16 4 9.2 8.5 5.8 15.2l6.8 5.2C14.2 15.6 18.7 12 24 12z"/>
                </svg>
                <span>{labels.google}</span>
              </button>
            </div>
          )}
          {showRoles && role !== 'patient' && <p className="auth-team-note"><ShieldCheck size={15} />{labels.googleTeamOnly}</p>}

          {mode === 'login' && <button type="button" className="auth-mode-toggle" onClick={() => changeMode('register')}>{labels.switchRegister}</button>}
          {mode === 'register' && <button type="button" className="auth-mode-toggle" onClick={() => changeMode('login')}>{labels.switchLogin}</button>}
          {(mode === 'forgot' || mode === 'reset') && <button type="button" className="auth-mode-toggle auth-back-button" onClick={() => changeMode('login')}><ArrowLeft size={15} />{labels.back}</button>}
          {mode === 'forgot' && <p className="auth-reset-footnote">{isArabic ? 'لأمانك، لا نكشف ما إذا كان البريد مسجلًا أم لا.' : 'For your privacy, we never reveal whether an email is registered.'}</p>}
        </section>
      </div>
    </div>
  )
}

function WorkspaceApp({ session, onLogout, fallbackLanguage, fallbackTheme }: {
  session: AuthSession
  onLogout: () => void
  fallbackLanguage: Language
  fallbackTheme: 'light' | 'dark'
}) {
  const accountStorageKey = (key: string) => `neurogrip:${session.userId}:${key}`
  const reduceMotion = useReducedMotion()
  const [language, setLanguage] = useState<Language>(() => readStorage<Language>(accountStorageKey('language'), fallbackLanguage))
  const [theme, setTheme] = useState<'light' | 'dark'>(() => readStorage<'light' | 'dark'>(accountStorageKey('theme'), fallbackTheme))
  const [activePage, setActivePage] = useState<Page>(session.role === 'patient' ? 'dashboard' : 'specialist')
  const [mobileOpen, setMobileOpen] = useState(false)
  const [notificationsOpen, setNotificationsOpen] = useState(false)
  const [notifications, setNotifications] = useState<AppNotification[]>([])
  const [activeSupportTicketId, setActiveSupportTicketId] = useState<string | null>(null)
  const [profile, setProfile] = useState<Profile>(() => {
    const stored = readStorage<Partial<Profile>>(accountStorageKey('profile'), {})
    return {
      fullName: stored.fullName ?? session.name,
      email: stored.email ?? session.email,
      phone: stored.phone ?? session.phone ?? '',
      preferredHand: stored.preferredHand ?? session.preferredHand ?? 'right',
      language: stored.language ?? fallbackLanguage,
    }
  })
  const [saved, setSaved] = useState(false)
  const [profileError, setProfileError] = useState('')
  const [motionEnabled, setMotionEnabled] = useState(true)
  const [battery, setBattery] = useState<BatteryState>(() => {
    const storedLevel = readStorage<number>(accountStorageKey('battery-level'), 78)
    const storedCharging = readStorage<boolean>(accountStorageKey('battery-charging'), false)
    return { level: Number.isFinite(storedLevel) ? Math.max(0, Math.min(100, Math.round(storedLevel))) : 78, charging: storedCharging === true, source: 'demo' }
  })
  const [deviceConnected, setDeviceConnected] = useState<boolean | null>(null)
  const t = (key: string) => dictionary[language][key] ?? dictionary.en[key] ?? key
  const isArabic = language === 'ar'

  const updateLanguage = (next: Language) => {
    if (next !== language) setLanguage(next)
  }
  const updateTheme = (next: 'light' | 'dark') => {
    if (next !== theme) setTheme(next)
  }
  const updateMotion = (next: boolean) => {
    if (next !== motionEnabled) setMotionEnabled(next)
  }

  useEffect(() => { localStorage.setItem(accountStorageKey('language'), JSON.stringify(language)); document.documentElement.lang = language; document.documentElement.dir = language === 'ar' ? 'rtl' : 'ltr' }, [language, session.userId])
  useEffect(() => { localStorage.setItem(accountStorageKey('theme'), JSON.stringify(theme)); document.documentElement.dataset.theme = theme }, [theme, session.userId])
  useEffect(() => { localStorage.setItem(accountStorageKey('profile'), JSON.stringify(profile)) }, [profile, session.userId])
  useEffect(() => { setProfile((current) => current.language === language ? current : { ...current, language }) }, [language])
  useEffect(() => {
    if (battery.source === 'demo') {
      localStorage.setItem(accountStorageKey('battery-level'), JSON.stringify(battery.level))
      localStorage.setItem(accountStorageKey('battery-charging'), JSON.stringify(battery.charging))
    }
  }, [battery, session.userId])
  useEffect(() => {
    let active = true
    const refreshNotifications = async () => {
      try {
        const response = await fetch('/api/notifications', { cache: 'no-store' })
        if (!response.ok) return
        const data = await response.json() as { notifications: AppNotification[] }
        if (active) setNotifications(data.notifications || [])
      } catch {
        // Keep the workspace usable if the local notification service is temporarily unavailable.
      }
    }
    void refreshNotifications()
    const timer = window.setInterval(() => { void refreshNotifications() }, 7000)
    return () => { active = false; window.clearInterval(timer) }
  }, [session.userId])

  useEffect(() => {
    const receiveDiagnostics = (event: Event) => {
      const detail = (event as CustomEvent<{ connected?: unknown }>).detail
      if (!detail || typeof detail.connected !== 'boolean') return
      setDeviceConnected(detail.connected)
    }
    window.addEventListener('neurogrip:diagnostics', receiveDiagnostics)
    return () => window.removeEventListener('neurogrip:diagnostics', receiveDiagnostics)
  }, [])

  useEffect(() => {
    let active = true
    fetch('/api/activity', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ page: activePage }),
    }).then((response) => {
      if (active && response.ok) window.dispatchEvent(new Event('neurogrip:activity-updated'))
    }).catch(() => undefined)
    return () => { active = false }
  }, [session.userId, activePage])

  useEffect(() => {
    // Device bridge contract: dispatch "neurogrip:battery" with { level, charging } when ESP32 telemetry is available.
    const receiveBatteryReading = (event: Event) => {
      const detail = (event as CustomEvent<{ level?: unknown; charging?: unknown }>).detail
      if (!detail || typeof detail.level !== 'number' || !Number.isFinite(detail.level)) return
      setBattery({
        level: Math.max(0, Math.min(100, Math.round(detail.level))),
        charging: detail.charging === true,
        source: 'device',
      })
    }
    window.addEventListener('neurogrip:battery', receiveBatteryReading)
    return () => window.removeEventListener('neurogrip:battery', receiveBatteryReading)
  }, [])

  const pageTitle = t(activePage)
  const motionOff = Boolean(reduceMotion) || !motionEnabled
  const transition = motionOff ? { duration: 0 } : { duration: 0.28, ease: [0.22, 1, 0.36, 1] as const }
  const initials = useMemo(() => profile.fullName.trim().split(/\s+/).filter(Boolean).slice(0, 2).map((part) => part[0]?.toUpperCase()).join(''), [profile.fullName])

  const changeAccountPassword = async (currentPassword: string, newPassword: string): Promise<string | null> => {
    try {
      const response = await fetch('/api/auth/change-password', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ currentPassword, newPassword }),
      })
      if (response.ok) return null
      const data = await response.json() as { code?: string }
      return data.code || 'password_change_failed'
    } catch {
      return 'password_change_failed'
    }
  }

  const saveProfile = async (): Promise<boolean> => {
    setProfileError('')
    setSaved(false)
    try {
      const response = await fetch('/api/auth/profile', {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ name: profile.fullName, phone: profile.phone, preferredHand: profile.preferredHand }),
      })
      if (!response.ok) {
        setProfileError(language === 'ar' ? 'تعذّر حفظ بيانات الحساب. راجع الاسم ورقم الهاتف وحاول مرة أخرى.' : 'Could not save your account details. Check your name and phone number, then try again.')
        return false
      }
      const data = await response.json() as { user?: AuthSession }
      if (data.user) {
        setProfile((current) => ({
          ...current, fullName: data.user!.name, phone: data.user!.phone || '',
          preferredHand: data.user!.preferredHand || 'right',
        }))
      }
      setSaved(true)
      window.setTimeout(() => setSaved(false), 2600)
      return true
    } catch {
      setProfileError(language === 'ar' ? 'تعذّر الاتصال بخدمة الحسابات.' : 'Could not reach the account service.')
      return false
    }
  }

  const goTo = (page: Page) => {
    if (session.role === 'patient' && page === 'specialist') return
    if (session.role !== 'patient' && page !== 'specialist' && page !== 'settings' && page !== 'support') return
    setActivePage(page)
    setMobileOpen(false)
    setNotificationsOpen(false)
    window.scrollTo({ top: 0, behavior: motionOff ? 'auto' : 'smooth' })
  }
  const markNotificationRead = async (notification: AppNotification) => {
    if (!notification.readAt) {
      const readAt = new Date().toISOString()
      setNotifications((current) => current.map((item) => item.id === notification.id ? { ...item, readAt } : item))
      try { await fetch(`/api/notifications/${notification.id}/read`, { method: 'POST' }) } catch { /* next refresh will sync the state */ }
    }
    if (notification.ticketId) {
      setActiveSupportTicketId(notification.ticketId)
      goTo('support')
    }
  }
  const markAllNotificationsRead = async () => {
    const readAt = new Date().toISOString()
    setNotifications((current) => current.map((item) => ({ ...item, readAt: item.readAt || readAt })))
    try { await fetch('/api/notifications/read-all', { method: 'POST' }) } catch { /* next refresh will sync the state */ }
  }
  const notificationTitle = (notification: AppNotification) => {
    if (notification.type === 'welcome') return t('notificationWelcomeTitle')
    if (notification.type === 'support_new_ticket') return t('notificationNewRequestTitle')
    if (notification.type === 'support_new_reply') return t('notificationNewReplyTitle')
    if (notification.type === 'support_forwarded') return t('notificationForwardedTitle')
    return t('notificationStatusTitle')
  }
  const notificationDescription = (notification: AppNotification) => {
    if (notification.type === 'welcome') return t('notificationWelcomeBody')
    if (notification.type === 'support_new_reply') return t(notification.actorRole === 'patient' ? 'notificationReplyFromPatient' : notification.actorRole === 'developer' ? 'notificationReplyFromDeveloper' : 'notificationReplyFromDoctor')
    if (notification.type === 'support_status') return t(notification.actorRole === 'developer' ? 'notificationStatusFromDeveloper' : 'notificationStatusFromDoctor')
    if (notification.type === 'support_forwarded') return t('notificationForwardedBody')
    if (notification.type === 'support_new_ticket') return t('notificationNewRequestBody')
    return t('notificationNewRequestBody')
  }
  const notificationTime = (value: string) => new Intl.DateTimeFormat(language === 'ar' ? 'ar-EG' : 'en-GB', { dateStyle: 'short', timeStyle: 'short' }).format(new Date(value))
  const unreadNotifications = notifications.filter((notification) => !notification.readAt).length
  const toggleNotifications = () => {
    setNotificationsOpen((current) => !current)
    if (!notificationsOpen) {
      fetch('/api/notifications', { cache: 'no-store' }).then(async (response) => {
        if (response.ok) {
          const data = await response.json() as { notifications: AppNotification[] }
          setNotifications(data.notifications || [])
        }
      }).catch(() => undefined)
    }
  }
  const visibleNavItems = session.role === 'patient' ? navItems : specialistNavItems


  return (
    <div className={`app-shell ${isArabic ? 'rtl' : 'ltr'} ${theme === 'dark' ? 'theme-dark' : 'theme-light'} ${motionOff ? 'reduce-motion' : ''}`} dir={isArabic ? 'rtl' : 'ltr'}>
      <AnimatePresence>
        {mobileOpen && <motion.button className="mobile-scrim" aria-label={t('closeMenu')} onClick={() => setMobileOpen(false)} initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} />}
      </AnimatePresence>
      <aside className={`sidebar ${mobileOpen ? 'sidebar-open' : ''}`}>
        <div className="brand-block">
          <div className="brand-symbol"><Hand size={31} strokeWidth={1.7} /><span className="brand-orbit" /></div>
          <div className="brand-name">NEURO<span>GRIP</span></div>
          <div className="brand-tagline">{t('brandLine')}</div>
        </div>
        <div className="nav-label">{t('mobileNav')}</div>
        <nav className="side-nav" aria-label={t('mobileNav')}>
          {visibleNavItems.map(({ id, icon: Icon, key }) => (
            <button key={id} className={`nav-item ${activePage === id ? 'active' : ''}`} onClick={() => goTo(id)}>
              <Icon size={19} strokeWidth={1.8} /><span>{t(key)}</span>
              {activePage === id && <motion.i layoutId="nav-indicator" className="nav-indicator" />}
            </button>
          ))}
        </nav>
        {session.role === 'patient' ? (
          <div className="sidebar-bottom">
            <div className="sidebar-art"><img src="/assets/hand-practice.png" alt="" /></div>
            <p>{t('independence')}</p>
            <div className="sidebar-wave" />
          </div>
        ) : (
          <div className="sidebar-bottom specialist-sidebar-bottom">
            <span>{session.role === 'doctor' ? (language === 'ar' ? 'مساحة المتابعة الطبية' : 'CLINICAL WORKSPACE') : (language === 'ar' ? 'مساحة المتابعة التقنية' : 'TECHNICAL WORKSPACE')}</span>
            <p>{session.role === 'doctor' ? (language === 'ar' ? 'متابعة الحالات والتقارير' : 'Patient cases and reports') : (language === 'ar' ? 'تشخيص الجهاز والحساسات' : 'Device and sensor diagnostics')}</p>
            <div className="sidebar-wave" />
          </div>
        )}
      </aside>

      <main className="main-area">
        <header className="topbar">
          <div className="topbar-start">
            <button className="icon-button mobile-menu-button" aria-label={t('openMenu')} onClick={() => setMobileOpen(true)}><Menu size={20} /></button>
            <div className="breadcrumb"><span>NEUROGRIP</span><ChevronRight size={14} /><strong>{pageTitle}</strong></div>
          </div>
          <div className="topbar-actions">
            <button
              className="theme-toggle-button"
              onClick={() => updateTheme(theme === 'light' ? 'dark' : 'light')}
              aria-label={t(theme === 'dark' ? 'switchToLight' : 'switchToDark')}
              title={t(theme === 'dark' ? 'switchToLight' : 'switchToDark')}
            >
              {theme === 'dark' ? <Sun size={17} /> : <Moon size={17} />}
              <span>{theme === 'dark' ? t('lightMode') : t('darkMode')}</span>
            </button>
            <button className="language-button" onClick={() => updateLanguage(language === 'en' ? 'ar' : 'en')} aria-label={t('languageMenu')}>
              <Globe2 size={17} /><span>{language === 'en' ? 'English' : 'العربية'}</span><ChevronDown size={14} />
            </button>
            <div className="notification-wrap">
              <button className={`icon-button ${notificationsOpen ? 'selected' : ''}`} aria-label={t('notifications')} aria-expanded={notificationsOpen} onClick={toggleNotifications}>
                <Bell size={19} />
                {unreadNotifications > 0 && <span className="notification-count">{unreadNotifications > 9 ? '9+' : unreadNotifications}</span>}
              </button>
              <AnimatePresence>
                {notificationsOpen && <motion.div className="notification-popover" initial={{ opacity: 0, y: 8, scale: .98 }} animate={{ opacity: 1, y: 0, scale: 1 }} exit={{ opacity: 0, y: 8 }} transition={transition}>
                  <div className="notification-popover-heading"><div className="popover-title">{t('notifications')}</div>{unreadNotifications > 0 && <button type="button" className="mark-read-button" onClick={() => void markAllNotificationsRead()}>{t('markAllRead')}</button>}</div>
                  {notifications.length ? <div className="notification-list">{notifications.slice(0, 25).map((notification) => (
                    <button type="button" key={notification.id} className={`notification-item ${notification.readAt ? '' : 'unread'}`} onClick={() => void markNotificationRead(notification)}>
                      <span className="notification-item-icon">{notification.type === 'welcome' ? <CheckCircle2 size={17} /> : <MessageCircle size={17} />}</span>
                      <span className="notification-item-content"><strong>{notificationTitle(notification)}</strong><small>{notificationDescription(notification)}{notification.subject ? ` · ${notification.subject}` : ''}</small><time>{notificationTime(notification.createdAt)}</time></span>
                      {!notification.readAt && <i className="notification-unread-dot" />}
                    </button>
                  ))}</div> : <div className="empty-notification"><CheckCircle2 size={23} /><span>{t('noNotifications')}</span></div>}
                </motion.div>}
              </AnimatePresence>
            </div>
            {session.role === 'patient' && <button className="avatar-button" onClick={() => goTo('profile')} aria-label={t('profileMenu')}>
              <span>{initials || <UserRound size={18} />}</span><ChevronDown size={13} />
            </button>}
            <span className="session-role-chip">{session.role === 'patient' ? (language === 'ar' ? 'المريض' : 'Patient') : session.role === 'doctor' ? (language === 'ar' ? 'الدكتور' : 'Doctor') : (language === 'ar' ? 'المطوّر' : 'Developer')}</span>
            <button className="logout-button" onClick={onLogout} aria-label={language === 'ar' ? 'تسجيل الخروج' : 'Sign out'} title={language === 'ar' ? 'تسجيل الخروج' : 'Sign out'}><LogOut size={17} /><span>{language === 'ar' ? 'خروج' : 'Sign out'}</span></button>
          </div>
        </header>

        <div className="page-wrap">
          <AnimatePresence mode="wait">
            <motion.div key={activePage} className="page-content" initial={{ opacity: 0, y: motionOff ? 0 : 12 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: motionOff ? 0 : -8 }} transition={transition}>
              {activePage === 'dashboard' && <Dashboard t={t} goTo={goTo} fullName={profile.fullName} battery={battery} deviceConnected={deviceConnected} onBatteryLevelChange={(level) => { setBattery((current) => ({ ...current, level, source: 'demo' })) }} onChargingChange={(charging) => { setBattery((current) => ({ ...current, charging, source: 'demo' })) }} />}
              {activePage === 'learning' && <LearningCenter t={t} />}
              {activePage === 'specialist' && session.role !== 'patient' && <SpecialistPortal role={session.role} userId={session.userId} language={language} batteryLevel={battery.level} batterySource={battery.source} />}
              {activePage === 'support' && <SupportCenter role={session.role} userId={session.userId} language={language} initialTicketId={activeSupportTicketId} />}
              {activePage === 'profile' && <ProfilePage t={t} profile={profile} setProfile={setProfile} saved={saved} error={profileError} onSave={saveProfile} onChangePassword={changeAccountPassword} language={language} onLanguageChange={updateLanguage} />}
              {activePage === 'settings' && <SettingsPage t={t} language={language} setLanguage={updateLanguage} theme={theme} setTheme={updateTheme} motionEnabled={motionEnabled} setMotionEnabled={updateMotion} />}
            </motion.div>
          </AnimatePresence>
          <footer className="page-footer"><span>© {new Date().getFullYear()} NEUROGRIP</span><span>{t('brandLine')}</span><button onClick={() => goTo('support')}>{t('support')} <ArrowUpRight size={13} /></button></footer>
        </div>
      </main>
    </div>
  )
}

function PageHeading({ eyebrow, title, desc, t }: { eyebrow?: string; title: string; desc: string; t: (key: string) => string }) {
  void t
  return <div className="page-heading"><div><div className="eyebrow">{eyebrow ?? 'NEUROGRIP / USER SPACE'}</div><h1>{title}</h1><p>{desc}</p></div><div className="heading-mark"><Sparkles size={21} /></div></div>
}

function Dashboard({ t, goTo, fullName, battery, deviceConnected, onBatteryLevelChange, onChargingChange }: { t: (key: string) => string; goTo: (page: Page) => void; fullName: string; battery: BatteryState; deviceConnected: boolean | null; onBatteryLevelChange: (level: number) => void; onChargingChange: (charging: boolean) => void }) {
  const firstName = fullName.trim().split(/\s+/)[0]
  const connectionState = deviceConnected === true ? 'connected' : deviceConnected === false ? 'offline' : 'pending'

  return (
    <div className="patient-dashboard">
      <header className="dashboard-intro">
        <div>
          <span className="dashboard-eyebrow">{t('dashboardEyebrow')}</span>
          <h1>{t('welcomeBack')}{firstName ? `, ${firstName}` : ''}<span>.</span></h1>
          <p>{t('dashboardIntro')}</p>
        </div>
        <div className="dashboard-care-reminder"><ShieldCheck size={17} /><span>{t('careReminder')}</span></div>
      </header>

      <section className="dashboard-main-grid">
        <motion.div className="welcome-hero dashboard-feature-hero" whileHover={{ y: -2 }} transition={{ duration: .22 }}>
          <div className="hero-copy">
            <span className="hero-kicker"><Sparkles size={14} /> {t('everydayCompanion')}</span>
            <h2>{t('dashboardHeroTitle')}</h2>
            <p>{t('dashboardHeroDesc')}</p>
            <button className="primary-button" onClick={() => goTo('learning')}><Play size={16} fill="currentColor" />{t('watchDemo')}<ArrowRight size={16} /></button>
          </div>
          <img src="/assets/prosthetic-hero.png" alt="Modern robotic prosthetic hand" className="hero-hand" />
          <div className="hero-glow" />
        </motion.div>

        <div className="dashboard-status-stack">
          <motion.div className="device-card" whileHover={{ y: -2 }} transition={{ duration: .22 }}>
            <div className="device-icon">{deviceConnected === true ? <Wifi size={25} /> : deviceConnected === false ? <WifiOff size={25} /> : <CircleHelp size={25} />}</div>
            <div className="device-copy">
              <span className="card-eyebrow">{t('device')}</span>
              <strong className={'status-pill ' + connectionState}>
                {deviceConnected === true ? <Wifi size={13} /> : deviceConnected === false ? <WifiOff size={13} /> : <CircleHelp size={13} />}
                {deviceConnected === true ? t('connected') : deviceConnected === false ? t('notConnected') : t('connectionPending')}
              </strong>
            </div>
            <p>{deviceConnected === true ? t('connectedHint') : deviceConnected === false ? t('connectHint') : t('pendingHint')}</p>
            <div className="device-card-actions">
              <button className="outline-button" onClick={() => goTo('profile')}><Smartphone size={15} />{t('manageDevice')}</button>
              <button className="outline-button" onClick={() => goTo('support')}><MessageCircle size={15} />{t('learnHow')}</button>
            </div>
            <div className="device-wave" />
          </motion.div>
          <BatteryFeature t={t} battery={battery} onBatteryLevelChange={onBatteryLevelChange} onChargingChange={onChargingChange} compact />
        </div>
      </section>

      <section className="dashboard-section">
        <div className="dashboard-section-heading">
          <div><span className="section-kicker">{t('startWithBasics')}</span><h2>{t('quickAccess')}</h2><p>{t('quickAccessDesc')}</p></div>
        </div>
        <div className="dashboard-action-grid">
          <motion.button className="dashboard-action-card action-howto" onClick={() => goTo('learning')} whileHover={{ y: -4 }} whileTap={{ scale: .99 }}>
            <span className="dashboard-action-icon"><MonitorPlay size={22} /></span>
            <span className="dashboard-action-copy"><strong>{t('howToUseCard')}</strong><small>{t('howToUseCardDesc')}</small><b>{t('watchDemo')} <ArrowRight size={14} /></b></span>
          </motion.button>
          <motion.button className="dashboard-action-card action-support" onClick={() => goTo('support')} whileHover={{ y: -4 }} whileTap={{ scale: .99 }}>
            <span className="dashboard-action-icon"><MessageCircle size={22} /></span>
            <span className="dashboard-action-copy"><strong>{t('supportCard')}</strong><small>{t('supportCardDesc')}</small><b>{t('learnHow')} <ArrowRight size={14} /></b></span>
          </motion.button>
          <motion.button className="dashboard-action-card action-profile" onClick={() => goTo('profile')} whileHover={{ y: -4 }} whileTap={{ scale: .99 }}>
            <span className="dashboard-action-icon"><UserRound size={22} /></span>
            <span className="dashboard-action-copy"><strong>{t('profileCard')}</strong><small>{t('profileCardDesc')}</small><b>{t('viewAll')} <ArrowRight size={14} /></b></span>
          </motion.button>
        </div>
      </section>

      <section className="dashboard-bottom-grid">
        <div className="dashboard-info-panel dashboard-prep-panel">
          <div className="dashboard-panel-heading"><span className="dashboard-panel-icon"><ShieldCheck size={19} /></span><div><h2>{t('sessionPrep')}</h2><p>{t('sessionPrepDesc')}</p></div></div>
          <div className="dashboard-prep-list">
            <div className="dashboard-prep-item"><span className="prep-number">01</span><div><strong>{t('prepComfortTitle')}</strong><p>{t('prepComfortDesc')}</p></div><CheckCircle2 size={17} /></div>
            <div className="dashboard-prep-item"><span className="prep-number">02</span><div><strong>{t('prepSpaceTitle')}</strong><p>{t('prepSpaceDesc')}</p></div><CheckCircle2 size={17} /></div>
            <div className="dashboard-prep-item"><span className="prep-number">03</span><div><strong>{t('prepGuidanceTitle')}</strong><p>{t('prepGuidanceDesc')}</p></div><CheckCircle2 size={17} /></div>
          </div>
        </div>

        <div className="dashboard-info-panel dashboard-movement-panel">
          <div className="dashboard-panel-heading"><span className="dashboard-panel-icon"><Hand size={19} /></span><div><h2>{t('movementExamples')}</h2><p>{t('movementExamplesDesc')}</p></div></div>
          <div className="dashboard-movement-grid">
            <div className="dashboard-movement-tile open"><span className="movement-tile-icon"><Hand size={23} /></span><strong>{t('openHand')}</strong><p>{t('openDesc')}</p></div>
            <div className="dashboard-movement-tile fist"><span className="movement-tile-icon"><Check size={23} /></span><strong>{t('fist')}</strong><p>{t('fistDesc')}</p></div>
          </div>
          <div className="dashboard-prototype-note"><Info size={14} /><span>{t('sampleLabel')}: {t('movementNote')}</span></div>
        </div>
      </section>
    </div>
  )
}

function LearningCenter({ t }: { t: (key: string) => string }) {
  const [videoUnavailable, setVideoUnavailable] = useState(false)
  const emgVideoSrc = '/assets/WhatsApp%20Video%202026-10-27%20at%204.00.39%20AM.mp4'

  return <>
    <PageHeading title={t('learningTitle')} desc={t('learningDesc')} t={t} />
    <section className="featured-video-card">
      <div className="featured-video-heading"><div><span className="section-kicker">{t('learnAtOwnPace')}</span><h2>{t('featuredVideo')}</h2></div><span className="soft-tag"><Video size={14} /> {t('videoIncluded')}</span></div>
      <div className="video-stage">
        {videoUnavailable ? (
          <div className="video-unavailable"><Video size={28} /><p>{t('videoMissing')}</p></div>
        ) : (
          <video
            src={emgVideoSrc}
            controls
            playsInline
            preload="metadata"
            className="uploaded-video"
            aria-label={t('featuredVideo')}
            onError={() => setVideoUnavailable(true)}
            onLoadedData={() => setVideoUnavailable(false)}
          />
        )}
      </div>
      <div className="fixed-video-note"><Info size={15} /><span>{t('videoFixedHint')}</span></div>
    </section>
    <div className="notice-card warning patient-safety-note"><ShieldCheck size={19} /><p>{t('noMedicalAdvice')}</p></div>
  </>
}


function BatteryFeature({ t, battery, onBatteryLevelChange, onChargingChange, compact = false }: {
  t: (key: string) => string
  battery: BatteryState
  onBatteryLevelChange: (level: number) => void
  onChargingChange: (charging: boolean) => void
  compact?: boolean
}) {
  const isLow = battery.level <= 20
  const BatteryIcon = battery.charging ? BatteryCharging : Battery
  return (
    <section className={`battery-card ${compact ? 'compact' : 'full'} ${isLow ? 'low' : ''}`} aria-label={t('batteryTitle')}>
      <div className="battery-card-head">
        <div className="battery-title-wrap">
          <div className="battery-icon"><BatteryIcon size={21} /></div>
          <div className="battery-title-copy"><strong>{t('batteryTitle')}</strong><span>{battery.source === 'device' ? t('batteryLive') : t('batteryDemo')}</span></div>
        </div>
        <strong className="battery-percent">{battery.level}%</strong>
      </div>
      <div className="battery-track" role="progressbar" aria-label={t('batteryTitle')} aria-valuemin={0} aria-valuemax={100} aria-valuenow={battery.level}>
        <span className="battery-fill" style={{ width: `${battery.level}%` }} />
      </div>
      <div className="battery-card-meta">
        <span className={`battery-status ${isLow ? 'warning' : 'healthy'}`}>{isLow ? t('batteryLow') : battery.charging ? t('charging') : t('batteryGood')}</span>
        {battery.source === 'demo' && <span className="battery-demo-label">{t('demoTag')}</span>}
      </div>
      {!compact && <>
        {battery.source === 'demo' && <div className="battery-controls">
          <label className="battery-range-label" htmlFor="battery-demo-level"><span>{t('adjustBattery')}</span><output>{battery.level}%</output></label>
          <input id="battery-demo-level" className="battery-range" type="range" min="0" max="100" step="1" value={battery.level} onChange={(event) => onBatteryLevelChange(Number(event.target.value))} />
          <label className="battery-charge-toggle"><input type="checkbox" checked={battery.charging} onChange={(event) => onChargingChange(event.target.checked)} /> <span>{t('charging')}</span></label>
        </div>}
        <p className="battery-note"><Info size={15} />{t(battery.source === 'device' ? 'batteryLiveNotice' : 'batteryDemoNotice')}</p>
      </>}
    </section>
  )
}

async function optimizeProfilePhoto(file: File): Promise<string> {
  if (!/^image\/(jpeg|png|webp)$/i.test(file.type) || file.size > 5 * 1024 * 1024) {
    throw new Error('invalid_photo')
  }
  const bitmap = await createImageBitmap(file)
  const scale = Math.min(1, 512 / Math.max(bitmap.width, bitmap.height))
  const canvas = document.createElement('canvas')
  canvas.width = Math.max(1, Math.round(bitmap.width * scale))
  canvas.height = Math.max(1, Math.round(bitmap.height * scale))
  const context = canvas.getContext('2d')
  if (!context) {
    bitmap.close()
    throw new Error('photo_processing_failed')
  }
  context.drawImage(bitmap, 0, 0, canvas.width, canvas.height)
  bitmap.close()
  for (const quality of [0.84, 0.76, 0.68, 0.58, 0.48]) {
    const blob = await new Promise<Blob | null>((resolve) => canvas.toBlob(resolve, 'image/jpeg', quality))
    if (blob && blob.size <= 150 * 1024) {
      return await new Promise<string>((resolve, reject) => {
        const reader = new FileReader()
        reader.onload = () => typeof reader.result === 'string' ? resolve(reader.result) : reject(new Error('photo_processing_failed'))
        reader.onerror = () => reject(new Error('photo_processing_failed'))
        reader.readAsDataURL(blob)
      })
    }
  }
  throw new Error('avatar_too_large')
}

async function optimizeCameraCanvas(canvas: HTMLCanvasElement): Promise<string> {
  for (const quality of [0.84, 0.76, 0.68, 0.58, 0.48]) {
    const blob = await new Promise<Blob | null>((resolve) => canvas.toBlob(resolve, 'image/jpeg', quality))
    if (blob && blob.size <= 150 * 1024) {
      return await new Promise<string>((resolve, reject) => {
        const reader = new FileReader()
        reader.onload = () => typeof reader.result === 'string' ? resolve(reader.result) : reject(new Error('photo_processing_failed'))
        reader.onerror = () => reject(new Error('photo_processing_failed'))
        reader.readAsDataURL(blob)
      })
    }
  }
  throw new Error('avatar_too_large')
}

function ProfilePage({ t, profile, setProfile, saved, error, onSave, onChangePassword, language, onLanguageChange }: {
  t: (key: string) => string
  profile: Profile
  setProfile: Dispatch<SetStateAction<Profile>>
  saved: boolean
  error: string
  onSave: () => Promise<boolean>
  onChangePassword: (currentPassword: string, newPassword: string) => Promise<string | null>
  language: Language
  onLanguageChange: (value: Language) => void
}) {
  const [avatar, setAvatar] = useState('')
  const [avatarBusy, setAvatarBusy] = useState(false)
  const [avatarError, setAvatarError] = useState('')
  const [avatarNotice, setAvatarNotice] = useState('')
  const [cameraOpen, setCameraOpen] = useState(false)
  const [cameraError, setCameraError] = useState('')
  const [currentPassword, setCurrentPassword] = useState('')
  const [newPassword, setNewPassword] = useState('')
  const [confirmNewPassword, setConfirmNewPassword] = useState('')
  const [passwordBusy, setPasswordBusy] = useState(false)
  const [passwordError, setPasswordError] = useState('')
  const [passwordNotice, setPasswordNotice] = useState('')
  const [details, setDetails] = useState<PatientProfileData>(() => ({ ...emptyPatientProfileData, preferredLanguage: language }))
  const [savedAssignedDoctorId, setSavedAssignedDoctorId] = useState('')
  const [savedDeviceSerialNumber, setSavedDeviceSerialNumber] = useState('')
  const [activityHistory, setActivityHistory] = useState<ActivityHistoryItem[]>([])
  const [documents, setDocuments] = useState<PatientDocument[]>([])
  const [doctors, setDoctors] = useState<DoctorOption[]>([])
  const [latestFeedback, setLatestFeedback] = useState<PatientFeedback | null>(null)
  const [detailsLoading, setDetailsLoading] = useState(true)
  const [detailsBusy, setDetailsBusy] = useState(false)
  const [detailsError, setDetailsError] = useState('')
  const [detailsNotice, setDetailsNotice] = useState('')
  const [consentBusy, setConsentBusy] = useState(false)
  const [documentBusy, setDocumentBusy] = useState(false)
  const [documentType, setDocumentType] = useState('medical_report')
  const [feedbackRating, setFeedbackRating] = useState(5)
  const [feedbackComment, setFeedbackComment] = useState('')
  const [feedbackBusy, setFeedbackBusy] = useState(false)
  const [feedbackNotice, setFeedbackNotice] = useState('')
  const documentRef = useRef<HTMLInputElement>(null)
  const videoRef = useRef<HTMLVideoElement>(null)
  const fileRef = useRef<HTMLInputElement>(null)
  const initials = profile.fullName.trim().split(/\s+/).filter(Boolean).slice(0, 2).map((part) => part[0]?.toUpperCase()).join('')
  const words = language === 'ar' ? {
    birth: 'تاريخ الميلاد', age: 'العمر', years: 'سنة', preferredLanguage: 'اللغة المفضلة',
    personalSection: 'البيانات الشخصية', medicalSection: 'البيانات الطبية', medicalIntro: 'معلومات اختيارية تساعد الطبيب على فهم الحالة ومتابعتها.',
    cause: 'سبب البتر', causeHint: 'حادث، حالة مرضية، أو سبب آخر', amputationDate: 'تاريخ البتر',
    affectedHand: 'اليد المصابة', right: 'اليمنى', left: 'اليسرى', both: 'كلتا اليدين',
    amputationLevel: 'مستوى البتر', amputationLevelHint: 'مثل: أسفل الكوع أو أعلى الكوع',
    medicalNotes: 'ملاحظات طبية', deviceSection: 'بيانات الجهاز الصناعي', deviceIntro: 'اربط ملفك بالجهاز المخصص لك لتسهيل التعرف عليه والصيانة.',
    deviceName: 'اسم الجهاز', deviceModel: 'موديل الجهاز', serial: 'الرقم التسلسلي', assignmentDate: 'تاريخ استلام الجهاز',
    deviceStatus: 'حالة الجهاز', active: 'نشط', maintenance: 'صيانة', inactive: 'غير نشط',
    supportSection: 'المتابعة والدعم الطبي', assignedDoctor: 'الدكتور المسؤول', chooseDoctor: 'اختر الدكتور المسؤول',
    noDoctors: 'لا يوجد أطباء مسجلون متاحون حاليًا', contactMethod: 'وسيلة التواصل المفضلة',
    emailMethod: 'البريد الإلكتروني', phoneMethod: 'الهاتف', whatsappMethod: 'واتساب',
    emergencyName: 'اسم شخص للطوارئ', emergencyPhone: 'رقم هاتف الطوارئ', emergencyRelation: 'صلة القرابة',
    followUpNotes: 'ملاحظات المتابعة', privacySection: 'الخصوصية وصلاحيات مشاركة البيانات',
    privacyIntro: 'أنت المتحكم في بياناتك. كل صلاحية مستقلة، ويمكنك إيقافها في أي وقت. عند تغيير الدكتور أو الجهاز، تُسحب صلاحية الطرف السابق قبل مشاركة البيانات الجديدة.',
    doctorAccess: 'السماح للدكتور المسؤول بالوصول', doctorAccessDesc: 'يسمح للدكتور المحفوظ في ملفك برؤية بياناتك الأساسية وبيانات الطرف الصناعي المخصص لك. لا يشمل ذلك الملاحظات أو المستندات الطبية إلا بعد موافقة طبية منفصلة.',
    developerAccess: 'مشاركة بيانات الجهاز مع المطوّر', developerAccessDesc: 'يسمح للمطوّر برؤية بيانات تعريف الجهاز ومعلوماته التقنية اللازمة للتشخيص والصيانة فقط. لا يمنحه الوصول إلى اسمك أو بيانات التواصل أو سجلك الطبي.',
    medicalConsent: 'الموافقة على مشاركة البيانات الطبية', medicalConsentDesc: 'تسمح للدكتور المحفوظ في ملفك بالاطلاع على تفاصيل البتر والملاحظات الطبية ومعلومات المتابعة والمستندات الطبية. يجب تشغيل صلاحية وصول الدكتور أولًا.',
    usageConsent: 'الموافقة على مشاركة بيانات الاستخدام', usageConsentDesc: 'تسمح للدكتور المحفوظ في ملفك برؤية تقييم رضاك عن استخدام الجهاز عند توفره. يجب تشغيل صلاحية وصول الدكتور أولًا.',
    activityHistory: 'سجل النشاط', activityHistoryIntro: 'سجل مختصر لأهم التغييرات على حسابك، مثل تحديث بيانات الملف، وتغيير الصلاحيات، وإدارة المستندات، وتحديث طلبات الدعم. لا تظهر هنا التنقلات اليومية أو تغييرات إعدادات العرض.', noConsentHistory: 'لم يتم تسجيل أي نشاط مهم بعد. ستظهر هنا التغييرات والإجراءات الأساسية مع التاريخ والوقت.', activityByYou: 'بواسطتك', activityByDoctor: 'بواسطة الدكتور', activityByDeveloper: 'بواسطة المطوّر',
    signed_in: 'تسجيل الدخول', account_created: 'إنشاء الحساب', signed_out: 'تسجيل الخروج', account_details_updated: 'تحديث بيانات الحساب',
    profile_photo_updated: 'تحديث الصورة الشخصية', profile_photo_removed: 'حذف الصورة الشخصية', password_changed: 'تغيير كلمة المرور',
    page_view_dashboard: 'فتح لوحة التحكم', page_view_learning: 'فتح صفحة طريقة الاستخدام', page_view_support: 'فتح الدعم', page_view_profile: 'فتح الملف الشخصي', page_view_settings: 'فتح الإعدادات', page_view_specialist: 'فتح بوابة المختصين',
    profile_updated: 'تحديث الملف الشخصي', doctor_assignment_changed: 'تغيير الدكتور المسؤول', device_details_changed: 'تحديث بيانات الجهاز',
    permission_doctorAccess_granted: 'تفعيل وصول الدكتور', permission_doctorAccess_revoked: 'سحب وصول الدكتور',
    permission_developerAccess_granted: 'تفعيل وصول المطوّر', permission_developerAccess_revoked: 'سحب وصول المطوّر',
    permission_medicalDataConsent_granted: 'تفعيل مشاركة البيانات الطبية', permission_medicalDataConsent_revoked: 'إيقاف مشاركة البيانات الطبية',
    permission_usageDataConsent_granted: 'تفعيل مشاركة بيانات الاستخدام', permission_usageDataConsent_revoked: 'إيقاف مشاركة بيانات الاستخدام',
    document_uploaded: 'رفع مستند طبي', document_deleted: 'حذف مستند طبي', document_downloaded: 'تحميل مستند طبي', doctor_viewed_shared_profile: 'اطّلع الدكتور على بيانات ملفك التي سمحت بمشاركتها', doctor_viewed_shared_documents: 'اطّلع الدكتور على المستندات الطبية التي شاركتها معه', doctor_downloaded_shared_document: 'حمّل الدكتور مستندًا طبيًا شاركته معه', developer_viewed_shared_device: 'اطّلع المطوّر على بيانات الجهاز التقنية التي سمحت بمشاركتها',
    feedback_submitted: 'إرسال تقييم المريض', support_request_created: 'إنشاء طلب دعم', support_message_sent: 'إرسال رسالة للدعم', support_request_updated: 'تحديث حالة طلب الدعم أو مشاركته',
    language_changed: 'تغيير لغة الموقع', theme_changed: 'تغيير مظهر الموقع', motion_preference_changed: 'تغيير إعدادات الحركة',
    notification_read: 'قراءة إشعار', notifications_marked_read: 'تحديد كل الإشعارات كمقروءة',
    demo_battery_level_changed: 'تغيير مستوى البطارية التجريبي', demo_charging_toggled: 'تغيير حالة الشحن التجريبية',
    granted: 'تمت الموافقة', revoked: 'تم سحب الموافقة', documentsSection: 'المستندات الطبية',
    documentsIntro: 'ارفع التقارير الطبية وتقارير التأهيل والوصفات في مكان خاص. الوصول إليها منفصل عن بيانات الملف.',
    documentType: 'نوع المستند', medicalReport: 'تقرير طبي', rehabReport: 'تقرير تأهيل', prescription: 'روشتة / وصفة طبية',
    chooseFile: 'اختيار ملف', uploadDocument: 'رفع المستند', noDocuments: 'لم يتم رفع مستندات بعد.',
    download: 'تحميل', delete: 'حذف', maxFile: 'PDF أو JPG أو PNG — حتى 2.5 ميجابايت لكل ملف.',
    feedbackSection: 'تقييم المريض', satisfaction: 'مدى رضاك عن تجربة استخدام الجهاز؟',
    feedbackComment: 'ملاحظات أو اقتراحات (اختياري)', sendFeedback: 'إرسال التقييم', lastFeedback: 'آخر تقييم',
    saveAll: 'حفظ بيانات الملف', saving: 'جارٍ الحفظ...', detailSaved: 'تم حفظ بيانات الملف بنجاح.',
    consentSaved: 'تم تحديث صلاحيات المشاركة.', documentSaved: 'تم رفع المستند بنجاح.', documentDeleted: 'تم حذف المستند.',
    feedbackSaved: 'شكرًا لك، تم حفظ تقييمك.', ratingLow: 'غير راضٍ', ratingHigh: 'راضٍ جدًا',
    privacyNote: 'يرى الدكتور البيانات الأساسية بعد موافقة الوصول فقط. تحتاج المعلومات الطبية والمستندات إلى موافقة طبية منفصلة. ولا يرى المطوّر إلا بيانات الجهاز التقنية.',
    doctorRequired: 'اختر الدكتور المسؤول قبل تفعيل صلاحية وصول الدكتور.',
    assignedDoctorRequired: 'يجب تعيين دكتور مسؤول قبل تفعيل هذه الصلاحية.',
    selectDoctorForAccess: 'اختر الدكتور المسؤول واحفظ التعيين أولًا. لن يتمكن أي دكتور جديد من رؤية بياناتك قبل تشغيل صلاحية الوصول.',
    enableDoctorFirst: 'شغّل صلاحية وصول الدكتور أولًا. بعد ذلك يمكنك اختيار مشاركة البيانات الطبية وبيانات الاستخدام كلٌّ على حدة.',
    doctorChanged: 'تغيير تعيين الدكتور لم يُحفظ بعد. احفظ التغيير لسحب صلاحيات الدكتور السابق. إذا اخترت دكتورًا جديدًا، يمكنك بعدها تفعيل الوصول له.',
    deviceSerialRequired: 'أدخل الرقم التسلسلي للجهاز واحفظ بياناته قبل تشغيل وصول المطوّر.',
    saveAssignedDoctor: 'حفظ تعيين الدكتور', saveDeviceSerial: 'حفظ بيانات الجهاز',
    doctorAssignmentSaved: 'تم حفظ الدكتور المسؤول. يمكنك الآن تشغيل صلاحية الوصول له. أي صلاحيات للدكتور السابق تم سحبها.',
    doctorAssignmentCleared: 'تم إلغاء تعيين الدكتور المسؤول وسحب جميع صلاحيات الوصول التي كانت ممنوحة للدكتور السابق.',
    deviceSerialSaved: 'تم حفظ الرقم التسلسلي. يمكنك الآن تشغيل وصول المطوّر. تم سحب أي صلاحية مرتبطة بالرقم السابق.',
    deviceSerialChanged: 'تم تغيير الرقم التسلسلي ولم يُحفظ بعد. احفظ بيانات الجهاز أولًا؛ وسيتم إيقاف وصول المطوّر السابق.',
    unknownError: 'تعذّر تنفيذ الطلب. حاول مرة أخرى.',
  } : {
    birth: 'Date of birth', age: 'Age', years: 'years', preferredLanguage: 'Preferred language',
    personalSection: 'Personal information', medicalSection: 'Medical information', medicalIntro: 'Optional details that help your clinician understand and follow your case.',
    cause: 'Amputation cause', causeHint: 'Accident, medical condition, or another cause', amputationDate: 'Amputation date',
    affectedHand: 'Affected hand', right: 'Right', left: 'Left', both: 'Both hands',
    amputationLevel: 'Amputation level', amputationLevelHint: 'For example: below elbow or above elbow',
    medicalNotes: 'Medical notes', deviceSection: 'Prosthetic device', deviceIntro: 'Link your profile to your assigned device for clear identification and maintenance.',
    deviceName: 'Device name', deviceModel: 'Device model', serial: 'Serial number', assignmentDate: 'Assignment date',
    deviceStatus: 'Device status', active: 'Active', maintenance: 'Maintenance', inactive: 'Inactive',
    supportSection: 'Medical support', assignedDoctor: 'Assigned doctor', chooseDoctor: 'Choose your assigned doctor',
    noDoctors: 'No registered doctors are available yet', contactMethod: 'Preferred contact method',
    emailMethod: 'Email', phoneMethod: 'Phone', whatsappMethod: 'WhatsApp',
    emergencyName: 'Emergency contact name', emergencyPhone: 'Emergency contact phone', emergencyRelation: 'Relationship',
    followUpNotes: 'Follow-up notes', privacySection: 'Privacy & data permissions',
    privacyIntro: 'You control your information. Each permission is separate and can be turned off at any time. Changing the assigned doctor or device first revokes the previous recipient’s access.',
    doctorAccess: 'Allow assigned doctor access', doctorAccessDesc: 'Allows the doctor saved in your profile to view your basic profile and assigned prosthetic details. Medical notes and documents stay hidden unless you separately enable Medical Data Consent.',
    developerAccess: 'Share device data with developer', developerAccessDesc: 'Allows the developer to view device identification and technical diagnostics needed for troubleshooting and maintenance only. It does not provide access to your name, contact details, or medical records.',
    medicalConsent: 'Medical data consent', medicalConsentDesc: 'Allows the doctor saved in your profile to view amputation details, medical notes, follow-up information, and uploaded medical documents. Doctor Access must be enabled first.',
    usageConsent: 'Usage data consent', usageConsentDesc: 'Allows the doctor saved in your profile to view your device satisfaction rating when available. Doctor Access must be enabled first.',
    activityHistory: 'Activity history', activityHistoryIntro: 'A focused record of important account changes, such as profile updates, permission changes, document actions, and support request updates. Routine navigation and display preferences are left out.', noConsentHistory: 'No important activity has been recorded yet. Key changes and actions will appear here with their date and time.', activityByYou: 'By you', activityByDoctor: 'By the doctor', activityByDeveloper: 'By the developer',
    signed_in: 'Signed in', account_created: 'Account created', signed_out: 'Signed out', account_details_updated: 'Account details updated',
    profile_photo_updated: 'Profile photo updated', profile_photo_removed: 'Profile photo removed', password_changed: 'Password changed',
    page_view_dashboard: 'Opened dashboard', page_view_learning: 'Opened How to Use', page_view_support: 'Opened support', page_view_profile: 'Opened profile', page_view_settings: 'Opened settings', page_view_specialist: 'Opened specialist portal',
    profile_updated: 'Patient profile updated', doctor_assignment_changed: 'Assigned doctor changed', device_details_changed: 'Device details updated',
    permission_doctorAccess_granted: 'Doctor Access enabled', permission_doctorAccess_revoked: 'Doctor Access revoked',
    permission_developerAccess_granted: 'Developer Access enabled', permission_developerAccess_revoked: 'Developer Access revoked',
    permission_medicalDataConsent_granted: 'Medical Data Consent enabled', permission_medicalDataConsent_revoked: 'Medical Data Consent revoked',
    permission_usageDataConsent_granted: 'Usage Data Consent enabled', permission_usageDataConsent_revoked: 'Usage Data Consent revoked',
    document_uploaded: 'Medical document uploaded', document_deleted: 'Medical document deleted', document_downloaded: 'Medical document downloaded', doctor_viewed_shared_profile: 'Doctor viewed the profile information you shared', doctor_viewed_shared_documents: 'Doctor viewed the medical documents you shared', doctor_downloaded_shared_document: 'Doctor downloaded a medical document you shared', developer_viewed_shared_device: 'Developer viewed the technical device details you shared',
    feedback_submitted: 'Patient feedback submitted', support_request_created: 'Support request created', support_message_sent: 'Support message sent', support_request_updated: 'Support request status or sharing updated',
    language_changed: 'Interface language changed', theme_changed: 'Appearance changed', motion_preference_changed: 'Motion preference changed',
    notification_read: 'Notification opened', notifications_marked_read: 'All notifications marked as read',
    demo_battery_level_changed: 'Demo battery level adjusted', demo_charging_toggled: 'Demo charging state changed',
    granted: 'Granted', revoked: 'Revoked', documentsSection: 'Medical documents',
    documentsIntro: 'Keep medical reports, rehabilitation reports, and prescriptions in one private place. Document access is separate from profile access.',
    documentType: 'Document type', medicalReport: 'Medical report', rehabReport: 'Rehabilitation report', prescription: 'Prescription',
    chooseFile: 'Choose file', uploadDocument: 'Upload document', noDocuments: 'No documents uploaded yet.',
    download: 'Download', delete: 'Delete', maxFile: 'PDF, JPG, or PNG — up to 2.5 MB per file.',
    feedbackSection: 'Patient feedback', satisfaction: 'How satisfied are you with your device experience?',
    feedbackComment: 'Comments or suggestions (optional)', sendFeedback: 'Submit feedback', lastFeedback: 'Latest feedback',
    saveAll: 'Save profile details', saving: 'Saving...', detailSaved: 'Your profile details have been saved.',
    consentSaved: 'Sharing permissions updated.', documentSaved: 'Document uploaded successfully.', documentDeleted: 'Document deleted.',
    feedbackSaved: 'Thank you. Your feedback has been saved.', ratingLow: 'Not satisfied', ratingHigh: 'Very satisfied',
    privacyNote: 'Doctors see basic profile details only after Doctor Access. Medical records and documents need separate Medical Data Consent. Developers can see technical device information only.',
    doctorRequired: 'Choose an assigned doctor before enabling doctor access.',
    assignedDoctorRequired: 'A doctor must be assigned before this permission can be enabled.',
    selectDoctorForAccess: 'Choose and save an assigned doctor first. A newly selected doctor cannot view your information until Doctor Access is enabled.',
    enableDoctorFirst: 'Enable Doctor Access first. You can then choose separately whether to share medical information and usage information.',
    doctorChanged: 'Your doctor selection has changed but is not saved. Save this change to revoke the previous doctor’s access. If you selected a new doctor, you can then enable access for them.',
    deviceSerialRequired: 'Enter and save the device serial number before enabling Developer Access.',
    saveAssignedDoctor: 'Save assigned doctor', saveDeviceSerial: 'Save device details',
    doctorAssignmentSaved: 'Assigned doctor saved. You can now enable Doctor Access. Any access held by the previous doctor has been revoked.',
    doctorAssignmentCleared: 'Doctor assignment cleared. All access previously granted to the former doctor has been revoked.',
    deviceSerialSaved: 'Device serial number saved. You can now enable Developer Access. Any permission tied to the previous serial number has been revoked.',
    deviceSerialChanged: 'The device serial number has changed but is not saved yet. Save the device details first; this will revoke the previous developer access.',
    unknownError: 'Something went wrong. Please try again.',
  }
  const updateDetail = <K extends keyof PatientProfileData>(key: K, value: PatientProfileData[K]) => setDetails((current) => ({ ...current, [key]: value }))
  const calculateAge = (value: string) => {
    if (!value) return ''
    const birth = new Date(value + 'T00:00:00')
    if (Number.isNaN(birth.getTime())) return ''
    const now = new Date()
    let age = now.getFullYear() - birth.getFullYear()
    if (now.getMonth() < birth.getMonth() || (now.getMonth() === birth.getMonth() && now.getDate() < birth.getDate())) age--
    return age >= 0 ? String(age) : ''
  }

  const refreshActivityHistory = async () => {
    try {
      const response = await fetch('/api/activity/history', { cache: 'no-store' })
      if (!response.ok) return
      const data = await response.json() as { activity?: ActivityHistoryItem[] }
      setActivityHistory(data.activity || [])
    } catch {
      // The last loaded history remains visible until the next successful refresh.
    }
  }

  useEffect(() => {
    let active = true
    void refreshActivityHistory()
    const refreshOnActivity = () => { void refreshActivityHistory() }
    window.addEventListener('neurogrip:activity-updated', refreshOnActivity)
    fetch('/api/patient/profile', { cache: 'no-store' })
      .then(async (response) => {
        if (!response.ok) throw new Error('profile_load_failed')
        return await response.json() as { profile?: Partial<PatientProfileData>; documents?: PatientDocument[]; latestFeedback?: PatientFeedback | null }
      })
      .then((data) => {
        if (!active) return
        setDetails({ ...emptyPatientProfileData, ...data.profile, consents: { ...emptyPatientProfileData.consents, ...(data.profile?.consents || {}) } })
        setSavedAssignedDoctorId(data.profile?.assignedDoctorId || '')
        setSavedDeviceSerialNumber(data.profile?.deviceSerialNumber || '')
        setDocuments(data.documents || [])
        setLatestFeedback(data.latestFeedback || null)
      })
      .catch(() => { if (active) setDetailsError(words.unknownError) })
      .finally(() => { if (active) setDetailsLoading(false) })
    fetch('/api/patient/doctors', { cache: 'no-store' })
      .then(async (response) => response.ok ? await response.json() as { doctors?: DoctorOption[] } : null)
      .then((data) => { if (active && data) setDoctors(data.doctors || []) })
      .catch(() => undefined)
    return () => {
      active = false
      window.removeEventListener('neurogrip:activity-updated', refreshOnActivity)
    }
  }, [])

  const savePatientDetails = async (): Promise<PatientProfileData | null> => {
    setDetailsBusy(true)
    setDetailsError('')
    setDetailsNotice('')
    try {
      const response = await fetch('/api/patient/profile', { method: 'PATCH', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(details) })
      const data = await response.json() as { profile?: PatientProfileData; code?: string }
      if (!response.ok || !data.profile) {
        const message = data.code === 'duplicate_device_serial'
          ? (language === 'ar' ? 'الرقم التسلسلي مستخدم بالفعل على جهاز آخر.' : 'This serial number is already assigned to another device.')
          : data.code === 'invalid_assigned_doctor'
            ? words.doctorRequired
            : words.unknownError
        setDetailsError(message)
        return null
      }
      const savedProfile = {
        ...emptyPatientProfileData,
        ...data.profile,
        consents: { ...emptyPatientProfileData.consents, ...data.profile.consents },
      }
      setDetails(savedProfile)
      setSavedAssignedDoctorId(savedProfile.assignedDoctorId || '')
      setSavedDeviceSerialNumber(savedProfile.deviceSerialNumber || '')
      onLanguageChange(data.profile.preferredLanguage)
      setDetailsNotice(words.detailSaved)
      void refreshActivityHistory()
      return savedProfile
    } catch {
      setDetailsError(words.unknownError)
      return null
    } finally {
      setDetailsBusy(false)
    }
  }

  const saveConsentPrerequisite = async (kind: 'doctor' | 'device') => {
    setDetailsError('')
    setDetailsNotice('')
    const savedProfile = await savePatientDetails()
    if (!savedProfile) return
    setDetailsNotice(kind === 'doctor'
      ? (savedProfile.assignedDoctorId ? words.doctorAssignmentSaved : words.doctorAssignmentCleared)
      : words.deviceSerialSaved)
  }

  const submitProfile = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault()
    if (detailsLoading || detailsBusy) return
    const accountSaved = await onSave()
    if (accountSaved) await savePatientDetails()
  }

  const updateConsent = async (key: keyof PatientProfileData['consents'], value: boolean) => {
    const isDoctorPermission = key === 'doctorAccess' || key === 'medicalDataConsent' || key === 'usageDataConsent'
    if (value && isDoctorPermission && !details.assignedDoctorId) {
      setDetailsError(words.doctorRequired)
      return
    }

    let savedProfile: PatientProfileData | null = null
    if (value && (key === 'doctorAccess' || key === 'developerAccess')) {
      savedProfile = await savePatientDetails()
      if (!savedProfile) return
    } else if (value && isDoctorPermission && details.assignedDoctorId !== savedAssignedDoctorId) {
      savedProfile = await savePatientDetails()
      if (!savedProfile) return
      setDetailsError(words.doctorChanged)
      return
    }

    const currentConsents = savedProfile?.consents || details.consents
    if (value && (key === 'medicalDataConsent' || key === 'usageDataConsent') && !currentConsents.doctorAccess) {
      setDetailsError(words.enableDoctorFirst)
      return
    }
    if (value && key === 'developerAccess' && !details.deviceSerialNumber.trim()) {
      setDetailsError(words.deviceSerialRequired)
      return
    }

    const next = { ...currentConsents, [key]: value }
    setConsentBusy(true)
    setDetailsError('')
    try {
      const response = await fetch('/api/patient/consents', {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ consents: next }),
      })
      const data = await response.json() as { consents?: PatientProfileData['consents']; code?: string }
      if (!response.ok || !data.consents) {
        setDetailsError(data.code === 'assigned_doctor_required' ? words.assignedDoctorRequired
          : data.code === 'doctor_access_required' ? words.enableDoctorFirst
            : data.code === 'device_serial_required' ? words.deviceSerialRequired
              : words.unknownError)
        return
      }
      setDetails((current) => ({ ...current, consents: data.consents! }))
      setDetailsNotice(words.consentSaved)
      void refreshActivityHistory()
    } catch {
      setDetailsError(words.unknownError)
    } finally {
      setConsentBusy(false)
    }
  }

  const uploadDocument = async (event: ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0]
    event.target.value = ''
    if (!file) return
    if (!['application/pdf', 'image/jpeg', 'image/png'].includes(file.type) || file.size > 2500000) {
      setDetailsError(words.maxFile)
      return
    }
    setDocumentBusy(true)
    setDetailsError('')
    try {
      const dataUrl = await new Promise<string>((resolve, reject) => {
        const reader = new FileReader()
        reader.onload = () => typeof reader.result === 'string' ? resolve(reader.result) : reject(new Error('file_read_failed'))
        reader.onerror = () => reject(new Error('file_read_failed'))
        reader.readAsDataURL(file)
      })
      const response = await fetch('/api/patient/documents', {
        method: 'POST', headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ documentType, fileName: file.name, mimeType: file.type, fileData: dataUrl.split(',')[1] }),
      })
      const data = await response.json() as { document?: PatientDocument; code?: string }
      if (!response.ok || !data.document) throw new Error('document_upload_failed')
      setDocuments((current) => [data.document!, ...current])
      setDetailsNotice(words.documentSaved)
      void refreshActivityHistory()
    } catch {
      setDetailsError(words.unknownError)
    } finally {
      setDocumentBusy(false)
    }
  }

  const downloadDocument = async (document: PatientDocument) => {
    try {
      const response = await fetch('/api/patient/documents/' + encodeURIComponent(document.id) + '/download')
      if (!response.ok) throw new Error('download_failed')
      const blob = await response.blob()
      const url = URL.createObjectURL(blob)
      const anchor = window.document.createElement('a')
      anchor.href = url
      anchor.download = document.fileName
      anchor.click()
      URL.revokeObjectURL(url)
      void refreshActivityHistory()
    } catch {
      setDetailsError(words.unknownError)
    }
  }

  const deleteDocument = async (document: PatientDocument) => {
    setDocumentBusy(true)
    try {
      const response = await fetch('/api/patient/documents/' + encodeURIComponent(document.id), { method: 'DELETE' })
      if (!response.ok) throw new Error('delete_failed')
      setDocuments((current) => current.filter((item) => item.id !== document.id))
      setDetailsNotice(words.documentDeleted)
      void refreshActivityHistory()
    } catch {
      setDetailsError(words.unknownError)
    } finally {
      setDocumentBusy(false)
    }
  }

  const submitFeedback = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault()
    setFeedbackBusy(true)
    setFeedbackNotice('')
    try {
      const response = await fetch('/api/patient/feedback', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ rating: feedbackRating, comment: feedbackComment }) })
      const data = await response.json() as { feedback?: PatientFeedback }
      if (!response.ok || !data.feedback) throw new Error('feedback_failed')
      setLatestFeedback(data.feedback)
      setFeedbackComment('')
      setFeedbackNotice(words.feedbackSaved)
      void refreshActivityHistory()
    } catch {
      setFeedbackNotice(words.unknownError)
    } finally {
      setFeedbackBusy(false)
    }
  }

  useEffect(() => {
    let active = true
    fetch('/api/auth/avatar', { cache: 'no-store' })
      .then(async (response) => response.ok ? await response.json() as { avatar?: string } : null)
      .then((data) => { if (active && data) setAvatar(data.avatar || '') })
      .catch(() => { if (active) setAvatarError(t('photoUploadFailed')) })
    return () => { active = false }
  }, [])

  useEffect(() => {
    if (!cameraOpen) return
    let active = true
    let stream: MediaStream | null = null
    const openCamera = async () => {
      try {
        if (!navigator.mediaDevices?.getUserMedia) throw new Error('camera_unavailable')
        stream = await navigator.mediaDevices.getUserMedia({
          audio: false,
          video: { facingMode: 'user', width: { ideal: 640 }, height: { ideal: 640 } },
        })
        if (!active) {
          stream.getTracks().forEach((track) => track.stop())
          return
        }
        if (videoRef.current) {
          videoRef.current.srcObject = stream
          await videoRef.current.play().catch(() => undefined)
        }
      } catch {
        if (active) {
          setCameraError(t('cameraUnavailable'))
          setCameraOpen(false)
        }
      }
    }
    void openCamera()
    return () => {
      active = false
      stream?.getTracks().forEach((track) => track.stop())
    }
  }, [cameraOpen])

  const saveAvatar = async (dataUrl: string) => {
    setAvatarBusy(true)
    setAvatarError('')
    setAvatarNotice('')
    try {
      const response = await fetch('/api/auth/avatar', {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ avatar: dataUrl }),
      })
      const data = await response.json() as { avatar?: string; code?: string }
      if (!response.ok) {
        setAvatarError(data.code === 'invalid_avatar' ? t('invalidPhoto') : t('photoUploadFailed'))
        return
      }
      setAvatar(data.avatar || dataUrl)
      setAvatarNotice(t('avatarSaved'))
      setCameraOpen(false)
      void refreshActivityHistory()
    } catch {
      setAvatarError(t('photoUploadFailed'))
    } finally {
      setAvatarBusy(false)
    }
  }

  const handleFileSelection = async (event: ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0]
    event.target.value = ''
    if (!file) return
    setAvatarError('')
    setAvatarNotice('')
    try {
      const optimized = await optimizeProfilePhoto(file)
      await saveAvatar(optimized)
    } catch (cause) {
      const code = cause instanceof Error ? cause.message : ''
      setAvatarError(code === 'avatar_too_large' ? t('avatarTooLarge') : t('invalidPhoto'))
    }
  }

  const capturePhoto = async () => {
    const video = videoRef.current
    if (!video || !video.videoWidth || !video.videoHeight) {
      setCameraError(t('cameraUnavailable'))
      return
    }
    const canvas = document.createElement('canvas')
    const scale = Math.min(1, 512 / Math.max(video.videoWidth, video.videoHeight))
    canvas.width = Math.max(1, Math.round(video.videoWidth * scale))
    canvas.height = Math.max(1, Math.round(video.videoHeight * scale))
    const context = canvas.getContext('2d')
    if (!context) {
      setCameraError(t('cameraUnavailable'))
      return
    }
    context.translate(canvas.width, 0)
    context.scale(-1, 1)
    context.drawImage(video, 0, 0, canvas.width, canvas.height)
    try {
      const optimized = await optimizeCameraCanvas(canvas)
      await saveAvatar(optimized)
    } catch {
      setCameraError(t('avatarTooLarge'))
    }
  }

  const removeAvatar = async () => {
    setAvatarBusy(true)
    setAvatarError('')
    setAvatarNotice('')
    try {
      const response = await fetch('/api/auth/avatar', { method: 'DELETE' })
      if (!response.ok) throw new Error('remove_failed')
      setAvatar('')
      setAvatarNotice(t('avatarRemoved'))
      void refreshActivityHistory()
    } catch {
      setAvatarError(t('photoUploadFailed'))
    } finally {
      setAvatarBusy(false)
    }
  }

  const submitPasswordChange = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault()
    setPasswordError('')
    setPasswordNotice('')
    if (!currentPassword) {
      setPasswordError(t('passwordRequired'))
      return
    }
    if (newPassword.length < 8) {
      setPasswordError(t('passwordWeak'))
      return
    }
    if (newPassword !== confirmNewPassword) {
      setPasswordError(t('passwordMismatch'))
      return
    }
    setPasswordBusy(true)
    const code = await onChangePassword(currentPassword, newPassword)
    setPasswordBusy(false)
    if (code) {
      const messages: Record<string, string> = {
        current_password_invalid: 'passwordCurrentInvalid',
        password_not_set: 'passwordNotSet',
        same_password: 'passwordSame',
        weak_password: 'passwordWeak',
        rate_limited: 'passwordChangeFailed',
      }
      setPasswordError(t(messages[code] || 'passwordChangeFailed'))
      return
    }
    setCurrentPassword('')
    setNewPassword('')
    setConfirmNewPassword('')
    setPasswordNotice(t('passwordUpdated'))
    void refreshActivityHistory()
  }

  return <>
    <PageHeading title={t('profileTitle')} desc={t('profileDesc')} t={t} />
    <div className="profile-layout profile-layout-expanded">
      <div className="profile-main-column">
        <section className="profile-card">
          <div className="profile-card-heading profile-card-heading-photo">
            <div className="profile-avatar-large">
              {avatar ? <img src={avatar} alt={t('profilePhoto')} /> : initials || <UserRound size={30} />}
            </div>
            <div className="profile-heading-copy"><span className="section-kicker">{t('personalInformation')}</span><h2>{profile.fullName || t('placeholderName')}</h2><p>{profile.email || t('placeholderEmail')}</p></div>
          </div>
          <section className="profile-photo-section">
            <div className="profile-photo-copy"><strong>{t('profilePhoto')}</strong><span>{t('profilePhotoHint')}</span></div>
            <div className="profile-photo-actions">
              <label className="profile-photo-button" htmlFor="profile-photo-file"><Upload size={16} />{t('uploadPhoto')}</label>
              <input ref={fileRef} id="profile-photo-file" className="profile-photo-input" type="file" accept="image/jpeg,image/png,image/webp" onChange={handleFileSelection} />
              <button className="profile-photo-button" type="button" onClick={() => { setCameraError(''); setCameraOpen(true) }}><Camera size={16} />{t('takePhoto')}</button>
              {avatar && <button className="profile-photo-remove" type="button" disabled={avatarBusy} onClick={removeAvatar}><Trash2 size={15} />{t('removePhoto')}</button>}
            </div>
            {cameraOpen && <div className="profile-camera-panel">
              <div className="profile-camera-top"><strong>{t('cameraTitle')}</strong><button type="button" aria-label={t('cameraCancel')} onClick={() => setCameraOpen(false)}><X size={17} /></button></div>
              <video ref={videoRef} autoPlay muted playsInline className="profile-camera-video" />
              {cameraError && <div className="auth-error" role="alert">{cameraError}</div>}
              <div className="profile-camera-actions"><button className="primary-button" type="button" disabled={avatarBusy} onClick={capturePhoto}><Camera size={16} />{t('capturePhoto')}</button><button type="button" className="outline-button" onClick={() => setCameraOpen(false)}>{t('cameraCancel')}</button></div>
            </div>}
            {avatarBusy && <div className="profile-inline-status">{t('loading')}</div>}
            {cameraError && <div className="auth-error" role="alert">{cameraError}</div>}
            {avatarError && <div className="auth-error" role="alert">{avatarError}</div>}
            {avatarNotice && <div className="profile-status-success"><CheckCircle2 size={15} />{avatarNotice}</div>}
          </section>
          <form onSubmit={submitProfile} className="profile-form">
            <label>{t('fullName')}<input required minLength={2} maxLength={80} value={profile.fullName} onChange={(event) => setProfile((current) => ({ ...current, fullName: event.target.value }))} placeholder={t('fullName')} /></label>
            <label>{t('email')}<input type="email" value={profile.email} disabled readOnly title={t('email')} /></label>
            <label>{t('phone')}<input type="tel" maxLength={30} value={profile.phone} onChange={(event) => setProfile((current) => ({ ...current, phone: event.target.value }))} placeholder="+20 1xx xxx xxxx" /></label>
            <label>{words.birth}<input type="date" value={details.dateOfBirth} max={new Date().toISOString().slice(0, 10)} onChange={(event) => updateDetail('dateOfBirth', event.target.value)} />{calculateAge(details.dateOfBirth) && <small className="profile-field-hint">{words.age}: {calculateAge(details.dateOfBirth)} {words.years}</small>}</label>
            <label>{words.preferredLanguage}<select value={details.preferredLanguage} onChange={(event) => updateDetail('preferredLanguage', event.target.value as Language)}><option value="en">English</option><option value="ar">العربية</option></select></label>
            <label>{t('preferredHand')}<select value={profile.preferredHand} onChange={(event) => setProfile((current) => ({ ...current, preferredHand: event.target.value }))}><option value="right">{t('rightHand')}</option><option value="left">{t('leftHand')}</option></select></label>
            {error && <div className="auth-error" role="alert">{error}</div>}
            <div className="profile-form-footer"><button className="primary-button" type="submit" disabled={detailsBusy || detailsLoading}><Check size={16} />{detailsBusy || detailsLoading ? words.saving : words.saveAll}</button>{saved && <span className="saved-message"><CheckCircle2 size={15} />{t('saved')}</span>}</div>
            {detailsLoading && <div className="profile-inline-status">{words.saving}</div>}
            {detailsError && <div className="auth-error" role="alert">{detailsError}</div>}
            {detailsNotice && <div className="profile-status-success"><CheckCircle2 size={15} />{detailsNotice}</div>}
          </form>
        </section>

        <section className="profile-card patient-profile-section">
          <div className="profile-section-heading"><span className="profile-section-icon medical"><HeartPulse size={19} /></span><div><span className="section-kicker">02 / MEDICAL</span><h2>{words.medicalSection}</h2><p>{words.medicalIntro}</p></div></div>
          <div className="profile-fields-grid">
            <label>{words.cause}<input maxLength={180} value={details.amputationCause} onChange={(event) => updateDetail('amputationCause', event.target.value)} placeholder={words.causeHint} /></label>
            <label>{words.amputationDate}<input type="date" value={details.amputationDate} max={new Date().toISOString().slice(0, 10)} onChange={(event) => updateDetail('amputationDate', event.target.value)} /></label>
            <label>{words.affectedHand}<select value={details.affectedHand} onChange={(event) => updateDetail('affectedHand', event.target.value as PatientProfileData['affectedHand'])}><option value="">—</option><option value="right">{words.right}</option><option value="left">{words.left}</option><option value="both">{words.both}</option></select></label>
            <label>{words.amputationLevel}<input maxLength={120} value={details.amputationLevel} onChange={(event) => updateDetail('amputationLevel', event.target.value)} placeholder={words.amputationLevelHint} /></label>
            <label className="profile-field-full">{words.medicalNotes}<textarea rows={3} maxLength={4000} value={details.medicalNotes} onChange={(event) => updateDetail('medicalNotes', event.target.value)} /></label>
          </div>
        </section>

        <section className="profile-card patient-profile-section">
          <div className="profile-section-heading"><span className="profile-section-icon device"><Smartphone size={19} /></span><div><span className="section-kicker">03 / DEVICE</span><h2>{words.deviceSection}</h2><p>{words.deviceIntro}</p></div></div>
          <div className="profile-fields-grid">
            <label>{words.deviceName}<input maxLength={120} value={details.deviceName} onChange={(event) => updateDetail('deviceName', event.target.value)} /></label>
            <label>{words.deviceModel}<input maxLength={120} value={details.deviceModel} onChange={(event) => updateDetail('deviceModel', event.target.value)} /></label>
            <label>{words.serial}<input maxLength={120} value={details.deviceSerialNumber} onChange={(event) => updateDetail('deviceSerialNumber', event.target.value)} /></label>
            <label>{words.assignmentDate}<input type="date" value={details.deviceAssignmentDate} onChange={(event) => updateDetail('deviceAssignmentDate', event.target.value)} /></label>
            <label>{words.deviceStatus}<select value={details.deviceStatus} onChange={(event) => updateDetail('deviceStatus', event.target.value as PatientProfileData['deviceStatus'])}><option value="active">{words.active}</option><option value="maintenance">{words.maintenance}</option><option value="inactive">{words.inactive}</option></select></label>
          </div>
        </section>

        <section className="profile-card patient-profile-section">
          <div className="profile-section-heading"><span className="profile-section-icon support"><Stethoscope size={19} /></span><div><span className="section-kicker">04 / CARE</span><h2>{words.supportSection}</h2></div></div>
          <div className="profile-fields-grid">
            <label>{words.assignedDoctor}<select value={details.assignedDoctorId} onChange={(event) => updateDetail('assignedDoctorId', event.target.value)}><option value="">{words.chooseDoctor}</option>{doctors.map((doctor) => <option value={doctor.id} key={doctor.id}>{doctor.name}</option>)}</select>{doctors.length === 0 && <small className="profile-field-hint">{words.noDoctors}</small>}</label>
            <label>{words.contactMethod}<select value={details.preferredContactMethod} onChange={(event) => updateDetail('preferredContactMethod', event.target.value as PatientProfileData['preferredContactMethod'])}><option value="email">{words.emailMethod}</option><option value="phone">{words.phoneMethod}</option><option value="whatsapp">{words.whatsappMethod}</option></select></label>
            <label>{words.emergencyName}<input maxLength={120} value={details.emergencyContactName} onChange={(event) => updateDetail('emergencyContactName', event.target.value)} /></label>
            <label>{words.emergencyPhone}<input type="tel" maxLength={30} value={details.emergencyContactPhone} onChange={(event) => updateDetail('emergencyContactPhone', event.target.value)} /></label>
            <label>{words.emergencyRelation}<input maxLength={80} value={details.emergencyContactRelationship} onChange={(event) => updateDetail('emergencyContactRelationship', event.target.value)} /></label>
            <label className="profile-field-full">{words.followUpNotes}<textarea rows={3} maxLength={4000} value={details.followUpNotes} onChange={(event) => updateDetail('followUpNotes', event.target.value)} /></label>
          </div>
          <p className="profile-sensitive-hint"><Shield size={15} />{words.privacyNote}</p>
        </section>

        <section className="profile-card patient-profile-section">
          <div className="profile-section-heading"><span className="profile-section-icon privacy"><ShieldCheck size={19} /></span><div><span className="section-kicker">05 / CONSENT</span><h2>{words.privacySection}</h2><p>{words.privacyIntro}</p></div></div>
          <div className="profile-consent-list">
            {([
              ['doctorAccess', words.doctorAccess, words.doctorAccessDesc],
              ['developerAccess', words.developerAccess, words.developerAccessDesc],
              ['medicalDataConsent', words.medicalConsent, words.medicalConsentDesc],
              ['usageDataConsent', words.usageConsent, words.usageConsentDesc],
            ] as const).map(([key, title, description]) => (
              <label className="profile-consent-row" key={key}>
                <span className="profile-consent-copy"><strong>{title}</strong><small>{description}</small></span>
                <input
                  type="checkbox"
                  checked={details.consents[key]}
                  disabled={
                    consentBusy || detailsBusy || detailsLoading ||
                    (key === 'doctorAccess' && (!details.assignedDoctorId || details.assignedDoctorId !== savedAssignedDoctorId)) ||
                    (key === 'developerAccess' && (!details.deviceSerialNumber.trim() || details.deviceSerialNumber.trim() !== savedDeviceSerialNumber.trim())) ||
                    ((key === 'medicalDataConsent' || key === 'usageDataConsent') &&
                      (!details.assignedDoctorId || !details.consents.doctorAccess || details.assignedDoctorId !== savedAssignedDoctorId) &&
                      !details.consents[key])
                  }
                  onChange={(event) => void updateConsent(key, event.target.checked)}
                />
                <i className="profile-consent-switch" aria-hidden="true"><b /></i>
              </label>
            ))}
          </div>
          <div className="profile-consent-hints">
            {!details.assignedDoctorId && details.assignedDoctorId === savedAssignedDoctorId && <p>{words.selectDoctorForAccess}</p>}
            {details.assignedDoctorId !== savedAssignedDoctorId && (
              <div className="profile-consent-hint-action">
                <p>{words.doctorChanged}</p>
                <button className="profile-consent-save" type="button" disabled={detailsBusy || detailsLoading || consentBusy} onClick={() => void saveConsentPrerequisite('doctor')}><Check size={14} />{words.saveAssignedDoctor}</button>
              </div>
            )}
            {details.assignedDoctorId && details.assignedDoctorId === savedAssignedDoctorId && !details.consents.doctorAccess && <p>{words.enableDoctorFirst}</p>}
            {!details.deviceSerialNumber.trim() && <p>{words.deviceSerialRequired}</p>}
            {details.deviceSerialNumber.trim() !== savedDeviceSerialNumber.trim() && (
              <div className="profile-consent-hint-action">
                <p>{words.deviceSerialChanged}</p>
                <button className="profile-consent-save" type="button" disabled={detailsBusy || detailsLoading || consentBusy} onClick={() => void saveConsentPrerequisite('device')}><Check size={14} />{words.saveDeviceSerial}</button>
              </div>
            )}
          </div>
          {([words.doctorAssignmentSaved, words.doctorAssignmentCleared, words.deviceSerialSaved, words.consentSaved] as string[]).includes(detailsNotice) && (
            <div className="profile-consent-feedback success"><CheckCircle2 size={15} />{detailsNotice}</div>
          )}
          {detailsError && (
            <div className="profile-consent-feedback error" role="alert"><Info size={15} />{detailsError}</div>
          )}
          <div className="profile-history">
            <div className="profile-history-heading">
              <div><h3>{words.activityHistory}</h3><p>{words.activityHistoryIntro}</p></div>
              <span className="profile-history-count">{activityHistory.length}</span>
            </div>
            {activityHistory.length ? activityHistory.map((item) => (
              <div className="profile-history-row profile-activity-row" key={item.id}>
                <span className="history-dot granted" />
                <span>{words[item.actionKey as keyof typeof words] || item.actionKey}</span>
                <strong>{item.actorRole === 'doctor' ? words.activityByDoctor : item.actorRole === 'developer' ? words.activityByDeveloper : words.activityByYou}</strong>
                <time>{new Date(item.createdAt).toLocaleString(language === 'ar' ? 'ar-EG' : 'en-GB')}</time>
              </div>
            )) : <p className="profile-muted-copy">{words.noConsentHistory}</p>}
          </div>
        </section>

        <section className="profile-card patient-profile-section">
          <div className="profile-section-heading"><span className="profile-section-icon documents"><FileText size={19} /></span><div><span className="section-kicker">06 / RECORDS</span><h2>{words.documentsSection}</h2><p>{words.documentsIntro}</p></div></div>
          <div className="profile-document-upload">
            <label>{words.documentType}<select value={documentType} onChange={(event) => setDocumentType(event.target.value)}><option value="medical_report">{words.medicalReport}</option><option value="rehabilitation_report">{words.rehabReport}</option><option value="prescription">{words.prescription}</option></select></label>
            <div><input ref={documentRef} type="file" accept="application/pdf,image/jpeg,image/png" onChange={(event) => void uploadDocument(event)} /><small>{words.maxFile}</small></div>
            {documentBusy && <span className="profile-inline-status">{words.saving}</span>}
          </div>
          <div className="profile-document-list">
            {documents.length ? documents.map((document) => (
              <div className="profile-document-row" key={document.id}><span className="profile-document-icon"><FileText size={17} /></span><span className="profile-document-copy"><strong>{document.fileName}</strong><small>{document.documentType === 'medical_report' ? words.medicalReport : document.documentType === 'rehabilitation_report' ? words.rehabReport : words.prescription} · {(document.byteSize / 1024).toFixed(0)} KB</small></span><button type="button" onClick={() => void downloadDocument(document)}>{<Upload size={14} />}{words.download}</button><button type="button" className="profile-document-delete" disabled={documentBusy} onClick={() => void deleteDocument(document)}><Trash2 size={14} />{words.delete}</button></div>
            )) : <p className="profile-muted-copy">{words.noDocuments}</p>}
          </div>
        </section>

        <section className="profile-card patient-profile-section">
          <div className="profile-section-heading"><span className="profile-section-icon feedback"><Star size={19} /></span><div><span className="section-kicker">07 / FEEDBACK</span><h2>{words.feedbackSection}</h2><p>{words.satisfaction}</p></div></div>
          <form className="profile-feedback-form" onSubmit={submitFeedback}>
            <div className="profile-rating-picker" role="radiogroup" aria-label={words.satisfaction}>
              {[1, 2, 3, 4, 5].map((value) => <button key={value} type="button" className={feedbackRating >= value ? 'selected' : ''} aria-pressed={feedbackRating === value} onClick={() => setFeedbackRating(value)}><Star size={20} fill={feedbackRating >= value ? 'currentColor' : 'none'} /></button>)}
              <span>{feedbackRating}/5</span>
            </div>
            <label>{words.feedbackComment}<textarea rows={3} maxLength={1200} value={feedbackComment} onChange={(event) => setFeedbackComment(event.target.value)} /></label>
            <div className="profile-form-footer"><button className="primary-button" type="submit" disabled={feedbackBusy}>{feedbackBusy ? words.saving : words.sendFeedback}</button>{feedbackNotice && <span className="saved-message">{feedbackNotice}</span>}</div>
          </form>
          {latestFeedback && <p className="profile-muted-copy">{words.lastFeedback}: {latestFeedback.rating}/5 · {new Date(latestFeedback.createdAt).toLocaleDateString(language === 'ar' ? 'ar-EG' : 'en-GB')}</p>}
        </section>

        <section className="profile-card profile-security-card">
          <div className="profile-security-heading"><div className="profile-security-icon"><KeyRound size={20} /></div><div><h2>{t('passwordSecurity')}</h2><p>{t('passwordChangeHint')}</p></div></div>
          <form className="profile-password-form" onSubmit={submitPasswordChange}>
            <label>{t('currentPassword')}<input type="password" autoComplete="current-password" required value={currentPassword} onChange={(event) => setCurrentPassword(event.target.value)} /></label>
            <label>{t('newPassword')}<input type="password" autoComplete="new-password" minLength={8} required value={newPassword} onChange={(event) => setNewPassword(event.target.value)} /></label>
            <label>{t('confirmNewPassword')}<input type="password" autoComplete="new-password" minLength={8} required value={confirmNewPassword} onChange={(event) => setConfirmNewPassword(event.target.value)} /></label>
            {passwordError && <div className="auth-error" role="alert">{passwordError}</div>}
            {passwordNotice && <div className="profile-status-success"><CheckCircle2 size={15} />{passwordNotice}</div>}
            <div className="profile-form-footer"><button className="primary-button" type="submit" disabled={passwordBusy}>{passwordBusy ? t('loading') : <><KeyRound size={16} />{t('updatePassword')}</>}</button></div>
          </form>
        </section>
      </div>
      <aside className="profile-side-note"><div className="note-icon"><ShieldCheck size={22} /></div><h3>{t('account')}</h3><p>{t('profilePrivacy')}</p><div className="profile-note-line"><span>{t('language')}</span><strong>{profile.language === 'ar' ? t('arabic') : t('english')}</strong></div><div className="profile-note-line"><span>{words.assignedDoctor}</span><strong>{doctors.find((doctor) => doctor.id === details.assignedDoctorId)?.name || '—'}</strong></div></aside>
    </div>
  </>
}


function SettingsPage({ t, language, setLanguage, theme, setTheme, motionEnabled, setMotionEnabled }: { t: (key: string) => string; language: Language; setLanguage: (value: Language) => void; theme: 'light' | 'dark'; setTheme: (value: 'light' | 'dark') => void; motionEnabled: boolean; setMotionEnabled: (value: boolean) => void }) {
  return <>
    <PageHeading title={t('settingsTitle')} desc={t('settingsDesc')} t={t} />
    <div className="settings-groups"><section className="settings-card"><div className="settings-card-heading"><div className="settings-icon"><Languages size={20} /></div><div><h2>{t('language')}</h2><p>Choose the language used across the interface.</p></div></div><div className="setting-options"><button className={language === 'en' ? 'setting-option selected' : 'setting-option'} onClick={() => setLanguage('en')}><span className="language-flag">EN</span><span>English</span>{language === 'en' && <CheckCircle2 size={17} />}</button><button className={language === 'ar' ? 'setting-option selected' : 'setting-option'} onClick={() => setLanguage('ar')}><span className="language-flag arabic-flag">ع</span><span>العربية</span>{language === 'ar' && <CheckCircle2 size={17} />}</button></div></section>
      <section className="settings-card"><div className="settings-card-heading"><div className="settings-icon"><Sun size={20} /></div><div><h2>{t('appearance')}</h2><p>{t('themeHelp')}</p></div></div><div className="setting-options theme-options"><button className={theme === 'light' ? 'setting-option theme-option selected' : 'setting-option theme-option'} onClick={() => setTheme('light')} aria-pressed={theme === 'light'}><span className="theme-preview light-preview"><Sun size={17} /></span><span>{t('lightMode')}</span>{theme === 'light' && <CheckCircle2 size={17} />}</button><button className={theme === 'dark' ? 'setting-option theme-option selected' : 'setting-option theme-option'} onClick={() => setTheme('dark')} aria-pressed={theme === 'dark'}><span className="theme-preview dark-preview"><Moon size={17} /></span><span>{t('darkMode')}</span>{theme === 'dark' && <CheckCircle2 size={17} />}</button></div></section>
      <section className="settings-card"><div className="settings-card-heading"><div className="settings-icon"><Sparkles size={20} /></div><div><h2>{t('motion')}</h2><p>{t('motionDesc')}</p></div></div><button className={`toggle-row ${motionEnabled ? 'toggle-on' : ''}`} onClick={() => setMotionEnabled(!motionEnabled)}><span><strong>{t('motion')}</strong><small>{t('accessibilityDesc')}</small></span><i className="toggle-switch"><b /></i></button></section>
      <section className="settings-card help-settings"><div className="settings-card-heading"><div className="settings-icon"><CircleHelp size={20} /></div><div><h2>{t('help')}</h2><p>{t('helpDesc')}</p></div></div></section>
    </div>
  </>
}

export default App
