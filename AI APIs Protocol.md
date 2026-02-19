### **Gemini Models Management Protocol**

**Purpose:** To manage request routing intelligently, ensure service continuity, and provide a transparent user experience when free usage limits are reached.

#### **1\. Intelligent Routing Matrix**

The model is selected based on the operation type to ensure the best performance:

* **\[High Precision and Complexity Category\]:** (Deep programming, advanced physics and sciences, scientific research, context up to 2M tokens) ⬅ Use exclusively: **gemini-2.5-pro**.  
* **\[Ultra Performance and Speed Category\]:** (Interactive conversations, multimedia, latest technologies) ⬅ Use exclusively: **gemini-3-flash-preview**.  
* **\[Balance and General Tasks Category\]:** (Text summarization, educational assistance, technical support) ⬅ Use exclusively: **gemini-2.5-flash**.  
* **\[Intensity and Background Processing Category\]:** (Data classification, rapid development tests, high request volume) ⬅ Use exclusively: **gemini-2.5-flash-lite**.

#### **2\. Automatic Fallback Plan and User Notification**

In case of receiving a **(429 \- Rate Limit)** error, the system transitions in the following sequence:

| Failing Model | Fallback Model | User Alert Message (UI) |
| :---- | :---- | :---- |
| gemini-2.5-pro | gemini-3-flash-preview | "We are now using the fast Gemini 3 engine to ensure an immediate response." |
| gemini-3-flash-preview | gemini-2.5-flash | "We are now using the balanced response engine to ensure service continuity." |
| gemini-2.5-flash | gemini-2.5-flash-lite | "We are experiencing high pressure; the Lite version has been activated to maintain stability." |
| **All Fail** | **Stop Attempts** | "The free quota has currently reached its maximum limit." |

#### **3\. "Service Continuity" System (User Option)**

When all free models fail, the following interface appears:

* **Alert Message:** "We apologize for the interruption, the maximum limit for free requests has been reached. You can wait a moment to retry automatically, or continue working immediately using your own API key."  
* **Action Buttons:**  
  1. **Button (1):** "Retry after 30 seconds".  
  2. **Button (2):** "Enter my API key" ⬅ (Redirects the user to the settings page with focus on the input box).  
* 

#### **4\. Strict Implementation Rules**

* **Transparency:** The application is committed to informing the user of every model change to ensure understanding of the response quality.  
* **Private Key Activation:** Once the user enters their private key, free restrictions are lifted, and gemini-2.5-pro is used as the default model for all tasks (or gemini-3-flash-preview if the user chooses speed).  
* **Technical Naming:** Adherence to the following names in the code:  
  * gemini-2.5-pro  
  * gemini-3-flash-preview  
  * gemini-2.5-flash  
  * Gemini-2.5-flash-lite

---

### 

### 

### **OpenAI Models Management Protocol**

**Purpose:** To manage requests under very low RPM constraints (3 requests/minute) and provide an intelligent fallback system to prevent application freezing.

#### **1\. Intelligent Routing Matrix**

Due to the severe restrictions on gpt-4o in the free account, tasks are distributed as follows:

* **\[Elite Category \- High Precision\]:** (Tasks that do not allow for error, complex logic, document analysis) ⬅ Use: **gpt-4o**.  
* **\[Daily Performance Category \- Standard\]:** (Conversations, summarization, translation, most application tasks) ⬅ Use: **gpt-4o-mini**.  
  * *Note: 4o-mini is offered as the default option to save the 4o quota for critical tasks.*  
*   
* **\[Simple Tasks Category \- Legacy\]:** (Text classification, one-word responses) ⬅ Use: **gpt-3.5-turbo**.

#### **2\. Emergency Protocol (Handling the 3 RPM Limit)**

Since the limit of 3 requests per minute is easily exceeded, the following logic is followed when receiving a 429 error (Rate Limit):

| Case (Error 429\) | Automatic Action | User Alert Message (UI) |
| :---- | :---- | :---- |
| gpt-4o fails | Immediate switch to gpt-4o-mini | "We are currently using the Mini version to bypass request pressure and ensure response speed." |
| gpt-4o-mini fails | Immediate switch to gpt-3.5-turbo | "The economical engine has been temporarily activated to maintain your connection." |
| **All Fail (Exceeding 200 daily requests)** | **Activate "Service Continuity" system** | "We apologize, the application's free quota for today has been exhausted." |

#### **3\. "Service Continuity" System (User Option)**

When all attempts fail or the 200 daily request limit is exceeded, the following interface is shown:

* **Alert Message:** *"Due to strict OpenAI restrictions (3 requests/minute), your request cannot be processed now. You can wait for 20 seconds to retry, or add your own API key to lift all restrictions."*  
* **Action Buttons:**  
  1. **Button (1):** "Retry" (Activated after a countdown to ensure the minute limit has passed).  
  2. **Button (2):** "Use my private key" ⬅ Redirects the user to the settings page (Focus on OpenAI Key field).  
* 

#### **4\. Strict Implementation Rules**

1. **TPM Management (20,000 tokens):** Sending large text files in a single request is prohibited to avoid consuming the token limit within one minute. Long texts must be segmented (Chunking).  
2. **Transparency:** The user must know that the OpenAI free account is very limited (3 requests only), to avoid negative application ratings when delays occur.  
3. **Private Key Mode:** When the user enters their key:  
   * The automatic fallback system is disabled.  
   * gpt-4o is set as the primary model.  
4.   
5. **Technical Naming:** Adherence to the following names in the code:  
   * gpt-4o  
   * gpt-4o-mini  
   * gpt-3.5-turbo

