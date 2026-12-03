
import json
import os
from datetime import datetime

FILE_NAME = "community_data.json"


def load_data():
    if os.path.exists(FILE_NAME):
        try:
            with open(FILE_NAME, "r", encoding="utf-8") as file:
                return json.load(file)
        except (json.JSONDecodeError, OSError):
            pass

    return {
        "posts": [],
        "next_id": 1
    }


def save_data(data):
    with open(FILE_NAME, "w", encoding="utf-8") as file:
        json.dump(data, file, indent=4)


def create_post(data):
    print("\n--- Create Community Post ---")
    author = input("Enter your name: ").strip()
    title = input("Enter post title: ").strip()
    content = input("Enter post content: ").strip()

    if not author or not title or not content:
        print("All fields are required.")
        return

    post = {
        "id": data["next_id"],
        "author": author,
        "title": title,
        "content": content,
        "likes": 0,
        "comments": [],
        "created_at": datetime.now().strftime("%Y-%m-%d %H:%M")
    }

    data["posts"].append(post)
    data["next_id"] += 1
    save_data(data)

    print("\nPost published successfully!")


def view_posts(data):
    print("\n--- Community Discussions ---")

    if not data["posts"]:
        print("No posts available.")
        return

    for post in data["posts"]:
        print("\nPost ID:", post["id"])
        print("Title:", post["title"])
        print("Author:", post["author"])
        print("Content:", post["content"])
        print("Likes:", post["likes"])
        print("Comments:", len(post["comments"]))
        print("Created:", post["created_at"])


def find_post(data, post_id):
    for post in data["posts"]:
        if post["id"] == post_id:
            return post
    return None


def like_post(data):
    try:
        post_id = int(input("Enter post ID to like: "))
    except ValueError:
        print("Please enter a valid ID.")
        return

    post = find_post(data, post_id)

    if post:
        post["likes"] += 1
        save_data(data)
        print("Post liked successfully!")
    else:
        print("Post not found.")


def add_comment(data):
    try:
        post_id = int(input("Enter post ID: "))
    except ValueError:
        print("Please enter a valid ID.")
        return

    post = find_post(data, post_id)

    if not post:
        print("Post not found.")
        return

    author = input("Enter your name: ").strip()
    comment = input("Enter your comment: ").strip()

    if not author or not comment:
        print("Name and comment are required.")
        return

    post["comments"].append({
        "author": author,
        "text": comment,
        "created_at": datetime.now().strftime("%Y-%m-%d %H:%M")
    })

    save_data(data)
    print("Comment added successfully!")


def search_posts(data):
    keyword = input("Enter a search keyword: ").strip().lower()

    if not keyword:
        print("Please enter a keyword.")
        return

    results = [
        post for post in data["posts"]
        if keyword in post["title"].lower()
        or keyword in post["content"].lower()
        or keyword in post["author"].lower()
    ]

    print("\n--- Search Results ---")

    if not results:
        print("No matching posts found.")
        return

    for post in results:
        print(f"\n[{post['id']}] {post['title']}")
        print("Author:", post["author"])
        print("Content:", post["content"])


def generate_ai_summary(data):
    try:
        post_id = int(input("Enter post ID for summary: "))
    except ValueError:
        print("Please enter a valid ID.")
        return

    post = find_post(data, post_id)

    if not post:
        print("Post not found.")
        return

    words = post["content"].split()
    summary = " ".join(words[:30])

    if len(words) > 30:
        summary += "..."

    print("\n--- AI-Style Summary Demo ---")
    print("Title:", post["title"])
    print("Summary:", summary)
    print("\nNote: This is an extractive demo, not an actual AI-generated summary.")


def show_analytics(data):
    posts = data["posts"]

    total_posts = len(posts)
    total_likes = sum(post["likes"] for post in posts)
    total_comments = sum(
        len(post["comments"]) for post in posts
    )

    authors = len(set(post["author"] for post in posts))

    print("\n--- Community Analytics ---")
    print("Total Posts:", total_posts)
    print("Total Likes:", total_likes)
    print("Total Comments:", total_comments)
    print("Unique Contributors:", authors)

    if total_posts:
        average_likes = total_likes / total_posts
        print("Average Likes per Post:", round(average_likes, 2))


def main():
    data = load_data()

    while True:
        print("\n================================")
        print(" AI COMMUNITY COLLABORATION HUB")
        print("================================")
        print("1. Create a Post")
        print("2. View All Posts")
        print("3. Like a Post")
        print("4. Add a Comment")
        print("5. Search Discussions")
        print("6. Generate AI-Style Summary")
        print("7. View Community Analytics")
        print("8. Exit")

        choice = input("\nChoose an option (1-8): ").strip()

        if choice == "1":
            create_post(data)
        elif choice == "2":
            view_posts(data)
        elif choice == "3":
            like_post(data)
        elif choice == "4":
            add_comment(data)
        elif choice == "5":
            search_posts(data)
        elif choice == "6":
            generate_ai_summary(data)
        elif choice == "7":
            show_analytics(data)
        elif choice == "8":
            save_data(data)
            print("Thank you for using AI Community Hub!")
            break
        else:
            print("Invalid option. Please choose between 1 and 8.")


if __name__ == "__main__":
    main()
  
