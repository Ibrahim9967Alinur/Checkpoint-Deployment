export default function Profile() {
  return (
    <div className="max-w-2xl mx-auto p-6 bg-white rounded-2xl shadow-lg">
      <h2 className="text-2xl font-bold mb-6">Profile</h2>

      {/* Profile Picture */}
      <div className="flex flex-col items-center mb-6">
        <img
          src="src\Images\profile.png"
          alt="User Profile"
          className="w-32 h-32 rounded-full border-4 border-blue-500 shadow-md object-cover"
        />
        <h3 className="mt-4 text-xl font-semibold">Ibrahim Alinur</h3>
        <p className="text-gray-500">ibrahimalinur9967@gmail.com</p>
      </div>

      {/* Profile Info */}
      <div className="space-y-4">
        <div>
          <p className="text-gray-600">Name:</p>
          <p className="font-semibold">Ibrahim Alinur</p>
        </div>
        <div>
          <p className="text-gray-600">Email:</p>
          <p className="font-semibold">ibrahimalinur9967@gmail.com</p>
        </div>
        <div>
          <p className="text-gray-600">Account Created:</p>
          <p className="font-semibold">Aug 22, 2025</p>
        </div>
      </div>
    </div>
  );
}
