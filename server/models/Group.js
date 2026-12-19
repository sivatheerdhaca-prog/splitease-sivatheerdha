
const mongoose = require("mongoose");

const groupSchema = new mongoose.Schema(
    {
        // Name of the group
        name: {
            type: String,
            required: true,
            trim: true
        },

        // User who created and owns the group
        owner: {
            type: mongoose.Schema.Types.ObjectId,
            ref: "User",
            required: true
        },

        // Names of people in the group
        members: {
            type: [String],
            required: true,
            validate: {
                validator: function (members) {
                    return members.length >= 2 &&
                           members.length <= 6;
                },
                message: "A group must have 2 to 6 members"
            }
        }
    },
    {
        timestamps: true
    }
);

module.exports = mongoose.model("Group", groupSchema);
