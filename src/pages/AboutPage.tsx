export default function AboutPage() {
    return (
        <div className="flex flex-col items-center justify-center w-full h-full">
            <div className="flex flex-col items-center justify-center w-4/5 bg-gray-300 rounded-2xl mt-5 p-10">
                <span className="text-4xl">About Car Management App</span>
                <span className="text-2xl mt-5">This application is built using React, TypeScript, and Zustand for state management. It allows users to manage their favorite cars and search through the car database.</span>
            </div>
        </div>
    );
}